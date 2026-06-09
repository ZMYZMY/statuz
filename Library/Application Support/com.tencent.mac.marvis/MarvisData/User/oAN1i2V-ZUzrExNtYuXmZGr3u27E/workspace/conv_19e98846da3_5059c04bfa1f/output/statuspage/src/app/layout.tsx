import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Statuz - Simple Status Pages for Small Teams",
  description: "Create beautiful status pages for your SaaS. Starting at $19/month.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}