import Link from "next/link";
import { getPageBySlug } from "@/lib/store";
import { STATUS_LABELS, STATUS_COLORS, INCIDENT_STATUS_LABELS } from "@/lib/types";

export default async function StatusPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);

  if (!page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
          <p className="text-[var(--muted)] mb-4">No status page exists for &quot;{slug}&quot;.</p>
          <Link href="/" className="text-[var(--blue)] hover:underline">
            Create your own →
          </Link>
        </div>
      </div>
    );
  }

  const overallStatus =
    page.components.length === 0
      ? "operational"
      : page.components.every((c) => c.status === "operational")
      ? "operational"
      : page.components.some((c) => c.status === "outage")
      ? "outage"
      : "degraded";

  const overallLabel =
    overallStatus === "operational"
      ? "All Systems Operational"
      : overallStatus === "outage"
      ? "Major Outage Detected"
      : "Some Systems Degraded";

  const overallColor =
    overallStatus === "operational"
      ? "bg-green-500"
      : overallStatus === "outage"
      ? "bg-red-500"
      : "bg-yellow-500";

  const ongoingIncidents = page.incidents.filter(
    (i) => i.status !== "resolved"
  );

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-2xl font-bold mb-1">{page.name}</h1>
        <p className="text-sm text-[var(--muted)]">System Status</p>
      </div>

      {/* Overall Status Banner */}
      <div
        className={`${overallColor} bg-opacity-10 border rounded-xl p-6 mb-8 text-center`}
        style={{
          backgroundColor:
            overallStatus === "operational"
              ? "rgba(34,197,94,0.08)"
              : overallStatus === "outage"
              ? "rgba(239,68,68,0.08)"
              : "rgba(234,179,8,0.08)",
          borderColor:
            overallStatus === "operational"
              ? "rgba(34,197,94,0.3)"
              : overallStatus === "outage"
              ? "rgba(239,68,68,0.3)"
              : "rgba(234,179,8,0.3)",
        }}
      >
        <div className="flex items-center justify-center gap-3">
          <div className={`w-3 h-3 rounded-full ${overallColor}`} />
          <span className="text-lg font-semibold">{overallLabel}</span>
        </div>
      </div>

      {/* Components */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-4">
          Services
        </h2>
        <div className="space-y-2">
          {page.components.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between bg-[var(--card)] border border-[var(--border)] rounded-lg px-4 py-3"
            >
              <span className="text-sm">{c.name}</span>
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${STATUS_COLORS[c.status]}`}
                />
                <span className="text-xs text-[var(--muted)]">
                  {STATUS_LABELS[c.status]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Incidents */}
      {ongoingIncidents.length > 0 && (
        <section className="mb-10">
          <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-4">
            Ongoing Incidents
          </h2>
          <div className="space-y-3">
            {ongoingIncidents.map((inc) => (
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
                {inc.description && (
                  <p className="text-sm text-[var(--muted)] mt-1">
                    {inc.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Past Incidents */}
      {page.incidents.filter((i) => i.status === "resolved").length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wide mb-4">
            Resolved Incidents
          </h2>
          <div className="space-y-2">
            {page.incidents
              .filter((i) => i.status === "resolved")
              .slice(0, 10)
              .map((inc) => (
                <div
                  key={inc.id}
                  className="text-sm text-[var(--muted)] flex items-center gap-2"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  {inc.title}
                  <span className="text-xs opacity-50">
                    — {new Date(inc.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-16 pt-8 border-t border-[var(--border)] text-center text-xs text-[var(--muted)]">
        Powered by{" "}
        <Link href="/" className="text-[var(--blue)] hover:underline">
          Statuz
        </Link>
      </footer>
    </div>
  );
}