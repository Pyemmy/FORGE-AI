import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "FORGE AI", template: "%s | FORGE AI" },
  robots: { index: false, follow: false },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-clip">{children}</div>;
}
