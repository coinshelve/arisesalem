import "./admin.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | ARISE admin" },
  description: "The school office's own part of the website.",
  robots: { index: false, follow: false },
};

/** The admin panel has its own stylesheet and none of the public site's header, footer or pop-up. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
