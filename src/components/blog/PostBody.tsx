import { Fragment } from "react";
import { PostPicture } from "./PostPicture";
import { pieces, type Block } from "@/lib/blog";
import { external } from "@/lib/links";
import { liveUrl, siteUrl } from "@/lib/seo";

const ownHosts = [siteUrl, liveUrl].map((address) => new URL(address).host);

/** True for an address on this website, which opens in the same tab. */
function isOwn(href: string) {
  try {
    return ownHosts.includes(new URL(href).host);
  } catch {
    return false;
  }
}

/** Words with their *bold* parts and links drawn. */
function Inline({ text }: { text: string }) {
  return text.split("\n").map((lineOfText, row) => (
    <Fragment key={row}>
      {row > 0 && <br />}
      {pieces(lineOfText).map((piece, index) => {
        const words = piece.href ? (
          <a href={piece.href} {...(!isOwn(piece.href) && external)}>
            {piece.text}
            {!isOwn(piece.href) && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        ) : (
          piece.text
        );
        return piece.bold ? <strong key={index}>{words}</strong> : <Fragment key={index}>{words}</Fragment>;
      })}
    </Fragment>
  ));
}

type PhotoBlock = Extract<Block, { kind: "photo" }>;

function Figure({ block, sizes }: { block: PhotoBlock; sizes: string }) {
  return (
    <figure className="post-photo">
      <PostPicture photo={block.photo} sizes={sizes} />
      {block.caption && <figcaption className="post-caption">{block.caption}</figcaption>}
    </figure>
  );
}

/** Photographs one after another are drawn together, everything else by itself. */
function grouped(blocks: Block[]) {
  const groups: Array<Exclude<Block, PhotoBlock> | PhotoBlock[]> = [];
  for (const block of blocks) {
    const last = groups[groups.length - 1];
    if (block.kind !== "photo") groups.push(block);
    else if (Array.isArray(last)) last.push(block);
    else groups.push([block]);
  }
  return groups;
}

/** The words and photographs of a post, block by block. */
export function PostBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="post-body">
      {grouped(blocks).map((block, index) => {
        if (Array.isArray(block)) {
          return block.length === 1 ? (
            <Figure key={index} block={block[0]} sizes="(min-width: 80rem) 54rem, (min-width: 64rem) 44rem, 92vw" />
          ) : (
            <div key={index} className="post-photos">
              {block.map((photo, place) => (
                <Figure key={place} block={photo} sizes={place === 0 && block.length % 2 === 1 ? "(min-width: 80rem) 54rem, 92vw" : "(min-width: 80rem) 27rem, 46vw"} />
              ))}
            </div>
          );
        }
        if (block.kind === "heading") {
          return (
            <h2 key={index} className="post-heading">
              {block.text}
            </h2>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={index} className="post-list">
              {block.items.map((item, place) => (
                <li key={place} className="post-item">
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="post-words">
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
