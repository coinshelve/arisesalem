import { newTab } from "@/lib/links";

/**
 * The public page itself, as it stands on a parent's phone, beside the boxes that change it. Only
 * where the screen has room: elsewhere there is the link.
 */
export function PhonePreview({ path, title, version = "" }: { path: string; title: string; version?: string }) {
  return (
    <aside className="phone" aria-label={title}>
      <p>
        <strong>On a parent&rsquo;s phone</strong>
        <a href={path} className="more-link" {...newTab}>
          Open the page<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
      <iframe key={version} src={path} title={title} loading="lazy" />
    </aside>
  );
}
