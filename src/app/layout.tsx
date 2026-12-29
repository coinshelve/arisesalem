import type { Metadata, Viewport } from "next";
import { Source_Sans_3 } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { school } from "@/content/school";
import { motionScript } from "@/lib/motion";
import { liveUrl } from "@/lib/seo";

// Literata as two fixed optical sizes (see fonts/README.md). The variable optical-size axis made the
// browser build a font instance for every heading size, which doubled the first layout on phones.
// The display cut is not preloaded: phones only need it below the first screen.
const literata = localFont({
  src: "./fonts/literata-text.woff2",
  weight: "400 900",
  variable: "--font-literata",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const literataDisplay = localFont({
  src: "./fonts/literata-display-500.woff2",
  weight: "500",
  variable: "--font-literata-display",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", display: "swap" });

// Starts decoding the preloaded fonts while the page is still arriving, so the first paint can use
// them. Left alone, the browser starts only when the first layout asks for a font, often paints the
// fallback first, and the swap moves words in the opening heading (a layout shift). The display cut
// is needed this early only where large headings use it (from 600px wide, see globals.css).
const loadFont = (font: string) => `f.load(${JSON.stringify(font)}).catch(n);`;
const fontScript = `try{var f=document.fonts,n=function(){};${loadFont(`1em ${literata.style.fontFamily}`)}${loadFont(`1em ${sourceSans.style.fontFamily}`)}if(matchMedia("(min-width: 37.5rem)").matches){${loadFont(`500 1em ${literataDisplay.style.fontFamily}`)}}}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(liveUrl),
  title: { default: `${school.name}, ${school.city}`, template: "%s | ARISE Salem" },
  applicationName: "ARISE Salem",
  formatDetection: { telephone: false, address: false, email: false },
};

// "only light": the logo's colours stay as they are on a phone set to darken websites by itself.
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "only light" };

/**
 * The document every page shares: language, type and the motion switch. The public pages get their
 * header, footer and pop-up from (site)/layout.tsx; the admin panel has its own frame.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The motion script sets data-motion on <html> before hydration, so React is told to expect it.
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${literata.variable} ${literataDisplay.variable} ${sourceSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: fontScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
