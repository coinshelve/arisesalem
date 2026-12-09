import type { ReactNode } from "react";
import { school } from "@/content/school";
import { external } from "@/lib/links";

/**
 * The platforms' own icons, drawn in one colour as their brand guidelines allow, so they sit in
 * the site's logo palette. Facebook, YouTube and X follow the official marks (paths from Simple
 * Icons, CC0); the Instagram glyph is built from its rounded square, lens and dot.
 */
const icons: Record<string, ReactNode> = {
  Facebook: (
    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
  ),
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2.16">
      <rect x="1.08" y="1.08" width="21.84" height="21.84" rx="5.9" />
      <circle cx="12" cy="12" r="5.08" />
      <circle cx="18.39" cy="5.58" r="1.44" fill="currentColor" stroke="none" />
    </g>
  ),
  YouTube: (
    <path
      fillRule="evenodd"
      d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z"
    />
  ),
  X: (
    <path
      fillRule="evenodd"
      d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
    />
  ),
};

/** The school's social media profiles, as icons. Each opens in a new tab and is marked nofollow. */
export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`social-links ${className}`}>
      {school.social.map((item) => (
        <li key={item.label}>
          <a href={item.href} className="social-link" {...external}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
              {icons[item.label]}
            </svg>
            <span className="sr-only">
              ARISE on {item.label} (opens in a new tab)
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
