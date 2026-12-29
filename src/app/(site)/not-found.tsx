import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";

export const metadata: Metadata = { title: "Page not found" };

/** For a gallery or a blog post that does not exist: the shell is already there. */
export default function NotFound() {
  return <NotFoundPage />;
}
