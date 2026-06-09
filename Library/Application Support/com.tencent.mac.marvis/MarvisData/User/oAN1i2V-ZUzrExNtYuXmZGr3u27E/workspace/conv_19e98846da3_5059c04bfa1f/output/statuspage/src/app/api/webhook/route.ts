import { NextResponse } from "next/server";
import { getPageById, updateComponentStatus } from "@/lib/store";

export async function POST(request: Request) {
  const body = await request.json();
  const { pageId, component, status } = body;
  if (!pageId || !component || !status) {
    return NextResponse.json({ error: "pageId, component, status required" }, { status: 400 });
  }
  const validStatuses = ["operational", "degraded", "outage", "maintenance"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "invalid status" }, { status: 400 });
  }
  const page = await getPageById(pageId);
  if (!page) return NextResponse.json({ error: "page not found" }, { status: 404 });
  const comp = page.components.find((c) => c.name === component || c.id === component);
  if (!comp) return NextResponse.json({ error: "component not found" }, { status: 404 });
  const updated = await updateComponentStatus(pageId, comp.id, status as "operational" | "degraded" | "outage" | "maintenance");
  return NextResponse.json(updated);
}