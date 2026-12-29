/**
 * Lets a test load the site's own rules straight from src: those files name each other as
 * "@/lib/campaign" and leave out the ending, which Node does not follow by itself.
 *
 *   import { source } from "./source.mjs";
 *   const { campaignView } = await source("lib/campaign");
 *
 * Only for files without browser or server code: the plain rules in src/lib and src/content.
 */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url);

/** The file a name without an ending stands for. */
const fileAt = (url) => [`${url}.ts`, `${url}/index.ts`, url].find((name) => existsSync(new URL(name)));

registerHooks({
  resolve(specifier, context, next) {
    const inside = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), src).href
      : specifier.startsWith(".") && context.parentURL?.startsWith(src.href)
        ? new URL(specifier, context.parentURL).href
        : null;
    const file = inside && fileAt(inside);
    return file ? { url: file, format: "module-typescript", shortCircuit: true } : next(specifier, context);
  },
});

export const source = (name) => import(`@/${name}`);
