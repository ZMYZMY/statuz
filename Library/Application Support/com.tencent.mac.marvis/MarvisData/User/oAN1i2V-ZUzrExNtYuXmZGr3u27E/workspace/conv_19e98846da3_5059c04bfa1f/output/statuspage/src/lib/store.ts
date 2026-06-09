import { supabase } from "./supabase";
import type { StatusPage, ServiceComponent, ComponentStatus } from "./types";

function normalizePage(page: any): StatusPage {
  return {
    ...page,
    components: (page.components || []).map(normalizeComp),
    incidents: (page.incidents || []).map(normalizeInc),
  };
}

function normalizeComp(c: any): ServiceComponent {
  return {
    id: c.id,
    name: c.name,
    status: c.status,
    monitorUrl: c.monitor_url || undefined,
    monitorInterval: c.monitor_interval ?? undefined,
    updatedAt: c.updated_at || c.updatedAt,
  };
}

function normalizeInc(i: any): Incident {
  return {
    id: i.id,
    title: i.title,
    description: i.description,
    status: i.status,
    severity: i.severity,
    componentIds: i.component_ids || i.componentIds || [],
    createdAt: i.created_at || i.createdAt,
    updatedAt: i.updated_at || i.updatedAt,
  };
}

// ---- RLS is enforced by user_id column; public pages still accessible by slug ----

export async function getAllPages(userId?: string): Promise<StatusPage[]> {
  if (!supabase) return [];
  let q = supabase.from("status_pages").select("*, components(*), incidents(*)").order("created_at", { ascending: false });
  if (userId) q = q.eq("user_id", userId);
  const { data, error } = await q;
  if (error) { console.error(error); return []; }
  return (data || []).map(normalizePage);
}

export async function getPageById(id: string, userId?: string): Promise<StatusPage | null> {
  if (!supabase) return null;
  let q = supabase.from("status_pages").select("*, components(*), incidents(*)").eq("id", id);
  if (userId) q = q.eq("user_id", userId);
  const { data, error } = await q.single();
  if (error) return null;
  return data ? normalizePage(data) : null;
}

export async function getPageBySlug(slug: string): Promise<StatusPage | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("status_pages")
    .select("*, components(*), incidents(*)")
    .eq("slug", slug).single();
  if (error) return null;
  return data ? normalizePage(data) : null;
}

export async function createPage(name: string, slug: string, userId: string): Promise<StatusPage | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("status_pages")
    .insert({ name, slug, user_id: userId })
    .select("*, components(*), incidents(*)")
    .single();
  if (error) { console.error(error); return null; }
  return data ? normalizePage(data) : null;
}

export async function addComponent(
  pageId: string,
  name: string,
  monitorUrl?: string,
  monitorInterval?: number
): Promise<ServiceComponent | null> {
  if (!supabase) return null;
  const row: Record<string, unknown> = { page_id: pageId, name, status: "operational" };
  if (monitorUrl) row.monitor_url = monitorUrl;
  if (monitorInterval) row.monitor_interval = monitorInterval;
  const { data, error } = await supabase
    .from("components")
    .insert(row)
    .select("*").single();
  if (error) { console.error(error); return null; }
  return data ? normalizeComp(data) : null;
}

export async function updateComponentStatus(
  pageId: string, compId: string, nextStatus: ComponentStatus
): Promise<ServiceComponent | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("components")
    .update({ status: nextStatus })
    .eq("id", compId).eq("page_id", pageId)
    .select("*").single();
  if (error) { console.error(error); return null; }

  const comp = data ? normalizeComp(data) : null;
  if (!comp) return null;

  if (nextStatus !== "operational") {
    const severity = nextStatus === "outage" ? "critical" : nextStatus === "degraded" ? "major" : "minor";
    await supabase.from("incidents").insert({
      page_id: pageId,
      title: `[${comp.name}] status changed to ${nextStatus}`,
      description: `Component "${comp.name}" is now ${nextStatus}.`,
      severity, status: "investigating",
    });
  }
  return comp;
}

export async function deleteComponent(pageId: string, compId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from("components").delete().eq("id", compId).eq("page_id", pageId);
  return !error;
}
