import "../../../post.css";
import "../../write.css";
import type { ReactNode } from "react";

/** The post is written in the type it is read in, so the editor shares the public blog's stylesheet. */
export default function BlogDeskLayout({ children }: { children: ReactNode }) {
  return children;
}
