// Uptime monitoring logic for Statuz
import { supabase } from "./supabase";

interface MonitoredComponent {
  id: string;
  page_id: string;
  name: string;
  status: string;
  monitor_url: string;
}

interface PingResult {
  success: boolean;
  statusCode?: number;
  responseMs: number;
  errorMsg?: string;
}

interface MonitorLog {
  id: string;
  component_id: string;
  status_code: number | null;
  success: boolean;
  response_ms: number;
  error_msg: string | null;
  checked_at: string;
}

/** Get all components that have a monitor_url set */
export async function getMonitoredComponents(): Promise<MonitoredComponent[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("components")
    .select("id, page_id, name, status, monitor_url")
    .not("monitor_url", "is", null);
  return data || [];
}

/** Ping a URL with 10s timeout, returns result */
export async function pingUrl(url: string): Promise<PingResult> {
  const start = Date.now();
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(url, { method: "HEAD", signal: ctrl.signal });
    clearTimeout(t);
    return { success: res.ok, statusCode: res.status, responseMs: Date.now() - start };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { success: false, responseMs: Date.now() - start, errorMsg: msg };
  }
}

/** Write a ping result to monitoring_logs */
export async function logResult(componentId: string, r: PingResult) {
  if (!supabase) return;
  await supabase.from("monitoring_logs").insert({
    component_id: componentId,
    status_code: r.statusCode ?? null,
    success: r.success,
    response_ms: r.responseMs,
    error_msg: r.errorMsg ?? null,
  });
}

/** Get the most recent N logs for a component (newest first) */
async function getRecentLogs(componentId: string, limit = 5): Promise<MonitorLog[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from("monitoring_logs")
    .select("*")
    .eq("component_id", componentId)
    .order("checked_at", { ascending: false })
    .limit(limit);
  return data || [];
}

function countConsecutive(logs: MonitorLog[], field: "success" | "fail"): number {
  let n = 0;
  for (const l of logs) {
    if (field === "success" && l.success) n++;
    else if (field === "fail" && !l.success) n++;
    else break;
  }
  return n;
}

/** After recording a ping, check if status should change */
export async function checkAndUpdateStatus(componentId: string) {
  if (!supabase) return;

  // get current status
  const { data: comp } = await supabase
    .from("components")
    .select("id, page_id, name, status, monitor_url")
    .eq("id", componentId)
    .single();
  if (!comp) return;

  const logs = await getRecentLogs(componentId, 5);
  if (logs.length < 3) return; // not enough data yet

  const consecFails = countConsecutive(logs, "fail");
  const consecOk = countConsecutive(logs, "success");

  let newStatus: string | null = null;

  // recovery: 2 consecutive successes → back to operational
  if (consecOk >= 2 && comp.status !== "operational") {
    newStatus = "operational";
  }
  // escalate: 5 consecutive fails → outage
  else if (consecFails >= 5) {
    newStatus = "outage";
  }
  // degrade: 3 consecutive fails → degraded (only from operational)
  else if (consecFails >= 3 && comp.status === "operational") {
    newStatus = "degraded";
  }

  if (!newStatus || newStatus === comp.status) return;

  // update component status
  await supabase.from("components").update({ status: newStatus }).eq("id", componentId);

  // auto-create incident on degrade/outage
  if (newStatus !== "operational") {
    const severity = newStatus === "outage" ? "critical" : "major";
    await supabase.from("incidents").insert({
      page_id: comp.page_id,
      title: `[${comp.name}] Auto-detected ${newStatus}`,
      description: `Monitoring detected ${consecFails} consecutive failures. ${comp.monitor_url} is unreachable.`,
      severity,
      status: "investigating",
    });
  }
}
