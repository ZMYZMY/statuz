import { NextResponse } from "next/server";
import { getPageById, updateComponentStatus } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth-server";
import type { ServiceComponent } from "@/lib/types";

const STATUS_CYCLE: ServiceComponent["status"][] = [
  "operational",
  "degraded",
  "outage",
  "maintenance",
  "operational",
];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; compId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, compId } = await params;
  const page = await getPageById(id, user.id);
  if (!page) return NextResponse.json({ error: "page not found" }, { status: 404 });

  const comp = page.components.find((c) => c.id === compId);
  if (!comp) return NextResponse.json({ error: "component not found" }, { status: 404 });

  const currentIdx = STATUS_CYCLE.indexOf(comp.status);
  const nextStatus =
    currentIdx === -1
      ? "operational"
      : STATUS_CYCLE[(currentIdx + 1) % STATUS_CYCLE.length];

  const updated = await updateComponentStatus(id, compId, nextStatus);
  return NextResponse.json(updated);
}
