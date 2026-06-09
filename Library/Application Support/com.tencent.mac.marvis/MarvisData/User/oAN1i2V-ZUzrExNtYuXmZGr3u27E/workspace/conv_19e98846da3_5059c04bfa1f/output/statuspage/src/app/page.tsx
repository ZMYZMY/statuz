import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-[var(--border)] px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold tracking-tight">Statuz</span>
        <Link
          href="/dashboard"
          className="bg-[var(--accent)] hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Dashboard
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-6">
          Status Pages for{" "}
          <span className="text-[var(--accent)]">Small Teams</span>
        </h1>
        <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto mb-10">
          Beautiful, lightweight status pages for your SaaS. Built for indie
          developers who don&apos;t want to pay $79/month to Atlassian.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/dashboard"
            className="bg-[var(--accent)] hover:bg-indigo-500 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Get Started Free
          </Link>
          <Link
            href="/status/demo"
            className="border border-[var(--border)] hover:border-[var(--muted)] px-6 py-3 rounded-lg font-medium transition-colors"
          >
            View Demo →
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-8">
        {[
          {
            title: "Quick Setup",
            desc: "Add your services, pick a slug, and your status page is live in under 5 minutes.",
          },
          {
            title: "Webhook Auto-Update",
            desc: "POST to a webhook URL to automatically update component status from your monitoring tools.",
          },
          {
            title: "Incident Timeline",
            desc: "Every status change is logged. Your users see exactly what happened and when.",
          },
        ].map((f) => (
          <div key={f.title} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
            <h3 className="font-semibold mb-2">{f.title}</h3>
            <p className="text-sm text-[var(--muted)]">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {[
            {
              name: "Starter",
              price: "$19",
              features: ["10 components", "Manual status updates", "Incident timeline", "Custom slug"],
            },
            {
              name: "Pro",
              price: "$39",
              features: ["50 components", "Webhook auto-update", "Custom domain", "Email notifications"],
              highlight: true,
            },
          ].map((p) => (
            <div
              key={p.name}
              className={`border rounded-xl p-8 ${
                p.highlight
                  ? "border-[var(--accent)] bg-[var(--card)]"
                  : "border-[var(--border)]"
              }`}
            >
              <h3 className="text-lg font-semibold mb-1">{p.name}</h3>
              <p className="text-4xl font-bold mb-6">
                {p.price}
                <span className="text-base font-normal text-[var(--muted)]">/mo</span>
              </p>
              <ul className="space-y-3 text-sm text-[var(--muted)]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-[var(--green)]">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-8 text-center text-sm text-[var(--muted)]">
        Statuz — A Micro SaaS by indie developers, for indie developers.
      </footer>
    </div>
  );
}