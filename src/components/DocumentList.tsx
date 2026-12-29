import { statSync } from "node:fs";
import path from "node:path";
import { encodeFile, type DisclosureDocument } from "@/content/disclosure";
import { newTabFor } from "@/lib/links";

/** File size read from the copy in /public, so it is always accurate. */
export function sizeOf(file: string) {
  if (!file.startsWith("/")) return null;
  try {
    const bytes = statSync(path.join(process.cwd(), "public", file)).size;
    return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`;
  } catch {
    // Failing the build is better than publishing a broken official document link.
    throw new Error(`Missing disclosure document: public${file}`);
  }
}

/** Official papers, each a file with its CBSE reference on the spine. */
export function DocumentList({ documents }: { documents: DisclosureDocument[] }) {
  return (
    <ul className="papers">
      {documents.map((doc) => {
        const size = sizeOf(doc.file);
        return (
          <li key={doc.ref}>
            <a href={encodeFile(doc.file)} className="paper" {...newTabFor(doc.file)}>
              <span className="paper-ref">{doc.ref}</span>
              <span className="paper-words">
                <span className="paper-title">{doc.title}</span>
                <span className="paper-size">
                  PDF{size ? `, ${size}` : ""}
                  {doc.heldOnPreviousSite && ", on the school\u2019s current website"}
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
