import { NextResponse } from "next/server";
import { getAllPages, createPage } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth-server";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(await getAllPages(user?.id));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, slug } = await request.json();
  if (!name || !slug) {
    return NextResponse.json({ error: "name and slug required" }, { status: 400 });
  }
  const page = await createPage(name, slug, user.id);
  return NextResponse.json(page, { status: 201 });
}
