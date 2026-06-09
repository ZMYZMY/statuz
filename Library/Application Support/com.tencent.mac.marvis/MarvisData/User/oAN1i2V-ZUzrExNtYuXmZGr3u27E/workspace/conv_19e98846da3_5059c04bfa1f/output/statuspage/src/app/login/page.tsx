"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  );

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user?.identities?.length === 0) {
          setMsg("该邮箱已注册，请前往登录");
        } else {
          setMsg("注册成功！请检查邮箱确认（如关闭邮件确认则直接可用）");
        }
      }
    } catch (e: any) {
      setMsg(e.message || "出错了");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-white text-center mb-2">Statuz</h1>
        <p className="text-gray-400 text-center mb-8 text-sm">自托管状态页</p>
        <form onSubmit={handle} className="space-y-4">
          <input className="w-full px-4 py-2.5 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-indigo-500 focus:outline-none text-sm" type="email" placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="w-full px-4 py-2.5 rounded-lg bg-gray-800 text-white border border-gray-700 focus:border-indigo-500 focus:outline-none text-sm" type="password" placeholder="密码（至少6位）" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          <button className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition disabled:opacity-50" type="submit" disabled={loading}>
            {loading ? "处理中..." : mode === "login" ? "登录" : "注册"}
          </button>
        </form>
        {msg && <p className="mt-4 text-center text-sm text-gray-400">{msg}</p>}
        <p className="mt-6 text-center text-sm text-gray-500">
          {mode === "login" ? "还没有账号？" : "已有账号？"}
          <button className="text-indigo-400 hover:underline ml-1" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMsg(""); }}>
            {mode === "login" ? "去注册" : "去登录"}
          </button>
        </p>
      </div>
    </div>
  );
}
