import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { absolute, schoolId, websiteId } from "@/lib/seo";

export type Crumb = { name: string; path: string };

type BreadcrumbsProps = {
  /** The pages between Home and the current one, ending with the current page. */
  trail: Crumb[];
  /** schema.org page type, for example AboutPage or ContactPage. */
  type?: string;
  className?: string;
};

export function Breadcrumbs({ trail, type = "WebPage", className }: BreadcrumbsProps) {
  const items = [{ name: "Home", path: "/" }, ...trail];
  const current = items[items.length - 1];

  return (
    <>
      <nav aria-label="Breadcrumb" className={className ? `crumbs ${className}` : "crumbs"}>
        <ol>
          {items.map((item, index) => (
            <li key={item.path}>
              {index < items.length - 1 ? (
                <Link href={item.path}>{item.name}</Link>
              ) : (
                <span aria-current="page">{item.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": type,
              "@id": `${absolute(current.path)}#webpage`,
              url: absolute(current.path),
              name: current.name,
              isPartOf: { "@id": websiteId },
              about: { "@id": schoolId },
              breadcrumb: { "@id": `${absolute(current.path)}#breadcrumb` },
              inLanguage: "en-IN",
            },
            {
              "@type": "BreadcrumbList",
              "@id": `${absolute(current.path)}#breadcrumb`,
              itemListElement: items.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                item: absolute(item.path),
              })),
            },
          ],
        }}
      />
    </>
  );
}
