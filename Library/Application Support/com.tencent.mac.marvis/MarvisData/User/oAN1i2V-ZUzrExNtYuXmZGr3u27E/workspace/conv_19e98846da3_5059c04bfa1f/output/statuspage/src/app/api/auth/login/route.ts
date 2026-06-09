import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function POST(request: Request) {
  const { email, password } = await request.json();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    }
  );

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return NextResponse.json({ error: error.message }, { status: 401 });

  // Set cookies manually
  const res = NextResponse.json({ success: true });
  if (data.session) {
    res.cookies.set("sb-access-token", data.session.access_token, { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    res.cookies.set("sb-refresh-token", data.session.refresh_token, { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
  }
  return res;
}
