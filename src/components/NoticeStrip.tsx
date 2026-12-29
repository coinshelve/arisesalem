import Link from "next/link";
import { external, isExternal } from "@/lib/links";
import { stripOn, stripTitle, type StripItem } from "@/lib/notices";

/**
 * Runs as the strip arrives, before it is painted: keeps the first item whose days include the
 * visitor's own date in India. The page may have been built yesterday, and a greeting must not
 * show a day late, nor the page move when it is put right.
 */
const pick = `(function(s){try{var d=new Date(Date.now()+198e5).toISOString().slice(0,10),on=0,c=s.children;for(var i=0;i<c.length;i++){var e=c[i],f=e.getAttribute("data-from");if(!f)continue;var y=!on&&f<=d&&e.getAttribute("data-until")>=d;e.hidden=!y;if(y)on=1}}catch(e){}})(document.currentScript.parentNode)`;

/**
 * What the school has switched on for today, above everything else on every page: that it is
 * closed, a notice, or a greeting on a special day (src/lib/notices.ts). With nothing on, there
 * is no strip.
 */
export function NoticeStrip({ items, today }: { items: StripItem[]; today: string }) {
  if (items.length === 0) return null;
  const now = stripOn(items, today);
  return (
    <div className="strip" role="region" aria-label="Notice from the school" suppressHydrationWarning>
      {items.map((item) => (
        <div
          key={`${item.kind}-${item.id}`}
          className="strip-item"
          data-kind={item.kind}
          data-from={item.from}
          data-until={item.until}
          hidden={item !== now}
          suppressHydrationWarning
        >
          <div className="wrap strip-row">
            <p>
              <strong>{stripTitle(item)}</strong>
              {item.text && <span> {item.text}</span>}
              {item.href &&
                (isExternal(item.href) ? (
                  <a href={item.href} className="strip-link" {...external}>
                    Read more
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link href={item.href} className="strip-link">
                    Read more
                  </Link>
                ))}
            </p>
          </div>
        </div>
      ))}
      <script dangerouslySetInnerHTML={{ __html: pick }} />
    </div>
  );
}
