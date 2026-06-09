import { NextResponse } from "next/server";
import { getPageById, addComponent } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth-server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const page = await getPageById(id, user.id);
  if (!page) return NextResponse.json({ error: "page not found" }, { status: 404 });

  const { name, monitorUrl, monitorInterval } = await request.json();
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }
  const comp = await addComponent(id, name, monitorUrl, monitorInterval);
  if (!comp) return NextResponse.json({ error: "add failed" }, { status: 500 });
  return NextResponse.json(comp, { status: 201 });
}
