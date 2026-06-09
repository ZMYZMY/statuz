import { NextResponse } from "next/server";
import {
  getMonitoredComponents,
  pingUrl,
  logResult,
  checkAndUpdateStatus,
} from "@/lib/monitor";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET() {
  const components = await getMonitoredComponents();

  for (const comp of components) {
    const result = await pingUrl(comp.monitor_url);
    await logResult(comp.id, result);
    await checkAndUpdateStatus(comp.id);
  }

  return NextResponse.json({ ok: true, monitored: components.length });
}
