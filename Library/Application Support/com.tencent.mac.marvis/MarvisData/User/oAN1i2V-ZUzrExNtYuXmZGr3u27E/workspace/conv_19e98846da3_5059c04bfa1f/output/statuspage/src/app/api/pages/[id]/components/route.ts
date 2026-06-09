import { NextResponse } from "next/server";
import {
  getPageById,
  addComponent,
  deleteComponent,
  updateComponentStatus,
} from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { name } = await request.json();
  if (!name) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }
  const comp = await addComponent(id, name);
  if (!comp) return NextResponse.json({ error: "page not found" }, { status: 404 });
  return NextResponse.json(comp, { status: 201 });
}