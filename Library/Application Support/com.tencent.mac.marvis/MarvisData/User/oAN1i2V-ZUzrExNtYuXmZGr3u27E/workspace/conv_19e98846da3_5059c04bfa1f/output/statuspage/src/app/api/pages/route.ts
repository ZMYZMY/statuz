import { NextResponse } from "next/server";
import { getAllPages, createPage } from "@/lib/store";

export async function GET() {
  return NextResponse.json(await getAllPages());
}

export async function POST(request: Request) {
  const { name, slug } = await request.json();
  if (!name || !slug) {
    return NextResponse.json({ error: "name and slug required" }, { status: 400 });
  }
  const page = createPage(name, slug);
  return NextResponse.json(page, { status: 201 });
}