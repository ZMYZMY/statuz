"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { StatusPage, ServiceComponent, Incident } from "@/lib/types";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  INCIDENT_STATUS_LABELS,
} from "@/lib/types";

// ---- Dashboard Page ----
export default function DashboardPage() {
  const router = useRouter();
  const [pages, setPages] = useState<StatusPage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [showNewPage, setShowNewPage] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUserEmail(d.user.email);
      });
  }, []);

  function loadData() {
    fetch("/api/pages")
      .then((r) => r.json())
      .then((data) => {
        setPages(data);
        setLoaded(true);
      });
  }

  if (!loaded) loadData();

  const selected = pages.find((p) => p.id === selectedId) || null;

  function createPage() {
    if (!newName || !newSlug) return;
    fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, slug: newSlug }),
    })
      .then((r) => r.json())
      .then((p: StatusPage) => {
        setPages([...pages, p]);
        setSelectedId(p.id);
        setShowNewPage(false);
        setNewName("");
        setNewSlug("");
      });
  }

  function addComponent(name: string, monitorUrl?: string) {
    if (!selectedId) return;
    fetch(`/api/pages/${selectedId}/components`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, monitorUrl }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Failed");
        return data as ServiceComponent;
      })
      .then((comp) => {
        setPages((prev) =>
          prev.map((p) =>
            p.id === selectedId
              ? { ...p, components: [...p.components, comp] }
              : p
          )
        );
      })
      .catch((err) => alert("Add failed: " + err.message));
  }

  function toggleStatus(compId: string) {
    if (!selectedId) return;
    fetch(`/api/pages/${selectedId}/components/${compId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Failed");
        return data as ServiceComponent;
      })
      .then((comp) => {
        setPages((prev) =>
          prev.map((p) =>
            p.id === selectedId
              ? {
                  ...p,
                  components: p.components.map((c) =>
                    c.id === compId ? comp : c
                  ),
                }
              : p
          )
        );
      })
      .catch((err) => alert("Toggle failed: " + err.message));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const statusCycle: ServiceComponent["status"][] = [
    "operational",
    "degraded",
    "outage",
    "maintenance",
    "operational",
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[var(--border)] p-4 flex flex-col">
        <Link href="/" className="text-lg font-bold mb-6 block">
          Statuz
        </Link>
        <div className="flex-1 space-y-1">
          {pages.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedId === p.id
                  ? "bg-[var(--accent)] text-white"
                  : "hover:bg-[var(--card)]"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowNewPage(true)}
          className="mt-4 w-full border border-[var(--border)] hover:border-[var(--muted)] rounded-lg py-2 text-sm transition-colors"
        >
          + New Page
        </button>
        {userEmail && (
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--muted)] truncate">{userEmail}</p>
            <button
              onClick={logout}
              className="mt-2 text-xs text-[var(--muted)] hover:text-red-400 transition-colors"
            >
              Logout
            </button>
          </div>
        )}
      </aside>

      {/* Main */}
      <main className="flex-1 p-8">
        {showNewPage && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 w-96">
              <h3 className="font-semibold mb-4">Create Status Page</h3>
              <input
                className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-2 mb-3 text-sm"
                placeholder="Page name (e.g. My SaaS)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <input
                className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-2 mb-4 text-sm"
                placeholder="Slug (e.g. my-saas)"
                value={newSlug}
                onChange={(e) =>
                  setNewSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))
                }
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowNewPage(false)}
                  className="px-4 py-2 text-sm text-[var(--muted)]"
                >
                  Cancel
                </button>
                <button
                  onClick={createPage}
                  className="bg-[var(--accent)] px-4 py-2 rounded-lg text-sm text-white"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}

        {!selected ? (
          <div className="flex items-center justify-center h-full text-[var(--muted)]">
            Select a page or create a new one
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold">{selected.name}</h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Public page:{" "}
                  <Link
                    href={`/status/${selected.slug}`}
                    className="text-[var(--blue)] hover:underline"
                    target="_blank"
                  >
                    /status/{selected.slug}
                  </Link>
                </p>
              </div>
            </div>

            {/* Components */}
            <section className="mb-10">
              <h3 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-4">
                Components
              </h3>
              <div className="space-y-2">
                {selected.components.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between bg-[var(--card)] border border-[var(--border)] rounded-lg px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${STATUS_COLORS[c.status]} flex-shrink-0`}
                      />
                      <div className="min-w-0">
                        <span className="text-sm font-medium">{c.name}</span>
                        {c.monitorUrl && (
                          <p className="text-xs text-[var(--muted)] truncate">
                            Monitoring: {c.monitorUrl}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleStatus(c.id)}
                      className="text-xs text-[var(--muted)] hover:text-[var(--text)] bg-[var(--bg)] px-3 py-1 rounded-md border border-[var(--border)] flex-shrink-0"
                    >
                      {STATUS_LABELS[c.status]}
                    </button>
                  </div>
                ))}
              </div>
              <AddComponentForm onAdd={addComponent} />
            </section>

            {/* Incidents */}
            <section>
              <h3 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-4">
                Incidents
              </h3>
              {selected.incidents.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No incidents yet.</p>
              ) : (
                <div className="space-y-3">
                  {selected.incidents.map((inc) => (
                    <div
                      key={inc.id}
                      className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-semibold uppercase px-2 py-0.5 rounded ${
                            inc.severity === "critical"
                              ? "bg-red-500/20 text-red-400"
                              : inc.severity === "major"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-blue-500/20 text-blue-400"
                          }`}
                        >
                          {inc.severity}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          {INCIDENT_STATUS_LABELS[inc.status]}
                        </span>
                      </div>
                      <p className="font-medium">{inc.title}</p>
                      <p className="text-sm text-[var(--muted)] mt-1">
                        {inc.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function AddComponentForm({ onAdd }: { onAdd: (name: string, monitorUrl?: string) => void }) {
  const [name, setName] = useState("");
  const [monitorUrl, setMonitorUrl] = useState("");
  return (
    <div className="space-y-2 mt-4">
      <div className="flex gap-2">
        <input
          className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm"
          placeholder="Add component (e.g. Payment Service)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          onClick={() => {
            if (name) {
              onAdd(name, monitorUrl || undefined);
              setName("");
              setMonitorUrl("");
            }
          }}
          className="bg-[var(--accent)] px-4 py-2 rounded-lg text-sm text-white"
        >
          Add
        </button>
      </div>
      <input
        className="w-full bg-[var(--card)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs text-[var(--muted)]"
        placeholder="Monitor URL (optional, e.g. https://api.example.com/health)"
        value={monitorUrl}
        onChange={(e) => setMonitorUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && name) {
            onAdd(name, monitorUrl || undefined);
            setName("");
            setMonitorUrl("");
          }
        }}
      />
    </div>
  );
}