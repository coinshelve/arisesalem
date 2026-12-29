import "../../post.css";
import type { ReactNode } from "react";

// A post given a later date appears on its day: the pages are built again every hour, and at once
// when something is saved in the admin panel.
export const revalidate = 3600;

export default function BlogLayout({ children }: { children: ReactNode }) {
  return children;
}
