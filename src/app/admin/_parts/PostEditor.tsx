"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ChangeEvent, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { deletePostAction, savePostAction } from "../_actions/blog";
import { keepBackup, readBackup, type Backup, type Draft, type Piece } from "./backup";
import { Grow } from "./Grow";
import { PhotoPicker } from "./PhotoPicker";
import { SaveBar } from "./SaveBar";
import { useSay } from "./Say";
import { starts, type Start } from "./starts";
import { useLeaveWarning } from "./useSave";
import { CopyLink } from "@/components/blog/CopyLink";
import { blocksFromText, checkPost, postLimits, readPost, toneOf, type Block, type Post, type PostPhoto } from "@/lib/blog";
import { dayParts, isDay, longDay, plainDay } from "@/lib/campaign";
import { external, newTab } from "@/lib/links";
import type { LibraryPhoto } from "@/lib/media";
import { clockText } from "@/lib/office";
import { postMessage, shareLink } from "@/lib/replies";
import { uploadSmallHref, type Problems } from "@/lib/settings";
import { useHydrated } from "@/lib/useHydrated";

/* ------------------------------------------------- a post, as it is being written */

const blank = (key: string, hint?: string): Piece => ({ key, kind: "text", text: "", hint });

/** A name of its own for every piece made here, and not one that an earlier visit left in the backup. */
let made = 0;
const newKey = () => `new-${(made += 1)}-${Date.now().toString(36)}`;

const piecesOf = (blocks: Block[]): Piece[] =>
  blocks
    .flatMap((block): Piece[] => {
      if (block.kind === "list") return block.items.map((text) => ({ key: "", kind: "item", text }));
      if (block.kind === "photo") return [{ key: "", kind: "photo", photo: block.photo, caption: block.caption }];
      return [{ key: "", kind: block.kind, text: block.text }];
    })
    .map((piece, index) => ({ ...piece, key: `first-${index}` }));

const startPieces = (start: Start): Piece[] =>
  starts[start].pieces.map((piece, index) =>
    piece.kind === "photo"
      ? { key: `start-${index}`, kind: "photo", photo: null, caption: "", hint: piece.hint }
      : { key: `start-${index}`, kind: piece.kind, text: "", hint: piece.hint },
  );

/** The blocks the pieces make, and for each block the piece it came from, to show a problem in its place. */
function blocksOf(pieces: Piece[]) {
  const blocks: Block[] = [];
  const keys: string[] = [];
  let open: Extract<Block, { kind: "list" }> | null = null;
  const add = (block: Block, key: string) => {
    blocks.push(block);
    keys.push(key);
  };
  for (const piece of pieces) {
    if (piece.kind === "photo") {
      open = null;
      if (piece.photo) add({ kind: "photo", photo: piece.photo, caption: piece.caption }, piece.key);
      continue;
    }
    const text = piece.text.trim();
    if (piece.kind === "item") {
      if (!text) continue;
      if (!open || open.items.length >= postLimits.items) add((open = { kind: "list", items: [] }), piece.key);
      open.items.push(text);
      continue;
    }
    open = null;
    if (!text) continue;
    if (piece.kind === "heading") add({ kind: "heading", text }, piece.key);
    // A keyboard's own paste button puts several paragraphs into one box: they part here.
    else for (const block of /\n\s*\n/.test(text) ? blocksFromText(text) : [{ kind: "text", text } as const]) add(block, piece.key);
  }
  return { blocks, keys };
}

const contentOf = (draft: Draft) =>
  JSON.stringify([draft.title.trim(), draft.summary.trim(), draft.date, draft.cover, blocksOf(draft.pieces).blocks]);

/** A long paragraph is cut after a sentence, so none is longer than a post can keep. */
function chunks(text: string): string[] {
  if (text.length <= postLimits.text) return [text];
  const head = text.slice(0, postLimits.text);
  const cut = Math.max(head.lastIndexOf(". ") + 1, head.lastIndexOf("\n"), head.lastIndexOf(" ")) || postLimits.text;
  return [text.slice(0, cut).trim(), ...chunks(text.slice(cut).trim())];
}

/* --------------------------------------------------------------------- the editor */

type EditorProps = {
  id: string;
  post: Post | null;
  today: string;
  /** For a new post: words for its title, and what it starts from */
  title: string;
  start: Start | null;
  library: LibraryPhoto[];
  /** The address of the public site, for links that are shared */
  site: string;
};

/**
 * The whole post, written on the page it will be read on. What is typed is also kept on this
 * phone or computer until it is saved, so a closed window or a lost connection costs nothing.
 */
export function PostEditor(props: EditorProps) {
  const here = useHydrated();
  // Drawn once by the server without knowing what this device keeps, then again knowing it.
  return <Editor key={here ? "here" : "arriving"} {...props} backup={here ? readBackup(props.id) : null} />;
}

function Editor({ id, post, today, title, start, library, site, backup }: EditorProps & { backup: Backup | null }) {
  const router = useRouter();
  const say = useSay();
  const root = useRef<HTMLDivElement>(null);
  const [stored, setStored] = useState(post);
  const [first] = useState<Draft>(() =>
    post
      ? { title: post.title, summary: post.summary, date: post.date || today, cover: post.cover, pieces: post.blocks.length > 0 ? piecesOf(post.blocks) : [blank("first-0")] }
      : { title, summary: "", date: today, cover: null, pieces: start ? startPieces(start) : [blank("first-0")] },
  );
  // A post that was never saved comes back from this device by itself. One that was, only if asked for.
  const lost = backup && contentOf(backup.draft) !== contentOf(first) ? backup : null;
  const [draft, setDraft] = useState<Draft>(!post && lost ? lost.draft : first);
  const [offer, setOffer] = useState(Boolean(post) && lost && lost.at > Date.parse(post?.savedAt || "1970-01-01") ? lost : null);
  const [savedContent, setSavedContent] = useState(() => contentOf(first));
  const [problems, setProblems] = useState<Problems>({});
  const [message, setMessage] = useState("");
  const [picking, setPicking] = useState<{ at: "cover" | string; replace?: boolean } | null>(null);
  const [justOut, setJustOut] = useState(false);
  const [sure, setSure] = useState(false);
  const [saving, begin] = useTransition();
  const want = useRef<{ key: string; at: number } | null>(null);
  const shift = useRef(false);

  const content = contentOf(draft);
  const unsaved = content !== savedContent;
  const live = Boolean(stored?.published);
  const day = isDay(draft.date) ? draft.date : today;
  const ahead = day > today;
  const tone = toneOf(id);
  const link = stored?.slug ? `/blog/${stored.slug}` : "";
  useLeaveWarning(unsaved);

  useEffect(() => {
    // While older words are on offer they are not written over.
    if (offer) return;
    const timer = window.setTimeout(() => keepBackup(id, unsaved ? draft : null), 500);
    return () => window.clearTimeout(timer);
  }, [id, draft, unsaved, offer]);

  // After a piece is added, split or joined, the cursor goes where the writer expects it.
  useEffect(() => {
    if (!want.current) return;
    const { key, at } = want.current;
    want.current = null;
    const box = root.current?.querySelector<HTMLTextAreaElement>(`[data-piece="${key}"]`);
    box?.focus();
    box?.setSelectionRange(at, at);
  });

  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const setPieces = (change: (pieces: Piece[]) => Piece[]) => {
    const spare = newKey();
    setDraft((current) => {
      const pieces = change(current.pieces);
      return { ...current, pieces: pieces.length > 0 ? pieces : [blank(spare)] };
    });
  };
  const setPiece = (key: string, patch: Partial<Piece>) =>
    setPieces((pieces) => pieces.map((piece) => (piece.key === key ? ({ ...piece, ...patch } as Piece) : piece)));

  /** Puts pieces after one, or at the end, and the cursor in the first of them. */
  function addAfter(key: string | null, added: Piece[], focus = true) {
    setPieces((pieces) => {
      const place = key === null ? pieces.length : pieces.findIndex((piece) => piece.key === key) + 1;
      return [...pieces.slice(0, place), ...added, ...pieces.slice(place)];
    });
    if (focus && added[0]) want.current = { key: added[0].key, at: 0 };
  }

  function onWords(piece: Extract<Piece, { text: string }>, event: ChangeEvent<HTMLTextAreaElement>) {
    const box = event.target;
    const value = box.value;
    const caret = box.selectionStart;
    // Enter: what stands after the cursor becomes a piece of its own. (Shift and Enter only breaks the line.)
    if (value.length > piece.text.length && value[caret - 1] === "\n" && !shift.current) {
      const before = value.slice(0, caret - 1);
      const after = value.slice(caret);
      if (piece.kind === "item" && !before.trim() && !after.trim()) return setPiece(piece.key, { kind: "text", text: "" });
      const next: Piece = { key: newKey(), kind: piece.kind === "item" ? "item" : "text", text: after };
      want.current = { key: next.key, at: 0 };
      return setPieces((pieces) => pieces.flatMap((other) => (other.key === piece.key ? [{ ...piece, text: before }, next] : [other])));
    }
    // A dash or a hash and a space at the start, as many are used to typing.
    if (piece.kind === "text" && !/^([-*\u2022]|#{1,3})\s/.test(piece.text)) {
      const mark = /^([-*\u2022]|#{1,3})\s/.exec(value);
      if (mark) {
        want.current = { key: piece.key, at: 0 };
        return setPiece(piece.key, { kind: mark[1].startsWith("#") ? "heading" : "item", text: value.slice(mark[0].length) });
      }
    }
    setPiece(piece.key, { text: value });
  }

  function onKey(piece: Extract<Piece, { text: string }>, event: KeyboardEvent<HTMLTextAreaElement>) {
    const box = event.currentTarget;
    shift.current = event.shiftKey;
    const place = draft.pieces.findIndex((other) => other.key === piece.key);
    const { selectionStart: from, selectionEnd: to } = box;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b" && to > from) {
      event.preventDefault();
      const words = piece.text.slice(from, to).trim();
      const lead = from + piece.text.slice(from, to).indexOf(words);
      if (words) setPiece(piece.key, { text: `${piece.text.slice(0, lead)}*${words}*${piece.text.slice(lead + words.length)}` });
      return;
    }
    if (event.key === "Backspace" && from === 0 && to === 0) {
      if (piece.kind !== "text") {
        event.preventDefault();
        want.current = { key: piece.key, at: 0 };
        return setPiece(piece.key, { kind: "text" });
      }
      const above = draft.pieces[place - 1];
      if (!above) return;
      if (above.kind !== "photo") {
        event.preventDefault();
        want.current = { key: above.key, at: above.text.length };
        return setPieces((pieces) => pieces.flatMap((other) => (other.key === piece.key ? [] : other.key === above.key ? [{ ...above, text: above.text + piece.text }] : [other])));
      }
      if (!piece.text) {
        event.preventDefault();
        return setPieces((pieces) => pieces.filter((other) => other.key !== piece.key));
      }
    }
    // The arrows carry on from one piece into the next.
    const next = event.key === "ArrowUp" && from === 0 && to === 0 ? draft.pieces[place - 1] : event.key === "ArrowDown" && from === piece.text.length ? draft.pieces[place + 1] : undefined;
    if (next && next.kind !== "photo") {
      const other = root.current?.querySelector<HTMLTextAreaElement>(`[data-piece="${next.key}"]`);
      if (!other) return;
      event.preventDefault();
      const at = event.key === "ArrowUp" ? next.text.length : 0;
      other.focus();
      other.setSelectionRange(at, at);
    }
  }

  /** Several paragraphs pasted at once, from WhatsApp or Word, become the pieces they look like. */
  function onPaste(piece: Extract<Piece, { text: string }>, event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = event.clipboardData.getData("text/plain");
    if (!/\n/.test(pasted.trim()) && pasted.length < postLimits.text) return;
    event.preventDefault();
    const box = event.currentTarget;
    const before = piece.text.slice(0, box.selectionStart);
    const after = piece.text.slice(box.selectionEnd);
    const added = piecesOf(blocksFromText(pasted))
      .flatMap((entry) => (entry.kind === "text" ? chunks(entry.text).map((text) => ({ ...entry, text })) : [entry]))
      .map((entry) => ({ ...entry, key: newKey() }));
    const last = added[added.length - 1];
    if (!last || last.kind === "photo") return;
    const end = last.text.length;
    last.text += after;
    want.current = { key: last.key, at: end };
    setPieces((pieces) => pieces.flatMap((other) => (other.key !== piece.key ? [other] : before.trim() ? [{ ...piece, text: before }, ...added] : added)));
  }

  function remove(piece: Piece, index: number) {
    setPieces((pieces) => pieces.filter((other) => other.key !== piece.key));
    if (piece.kind === "photo" ? !piece.photo : !piece.text.trim()) return;
    say(piece.kind === "photo" ? "Photo removed." : "Words removed.", {
      undo: () => setPieces((pieces) => [...pieces.slice(0, index), piece, ...pieces.slice(index)]),
    });
  }

  function move(key: string, by: -1 | 1) {
    setPieces((pieces) => {
      const from = pieces.findIndex((piece) => piece.key === key);
      const to = from + by;
      if (from < 0 || to < 0 || to >= pieces.length) return pieces;
      const moved = [...pieces];
      [moved[from], moved[to]] = [moved[to], moved[from]];
      return moved;
    });
  }

  function onPicked(photos: PostPhoto[]) {
    if (!picking || photos.length === 0) return setPicking(null);
    if (picking.at === "cover") set({ cover: photos[0] });
    else {
      const [one, ...others] = photos.map((photo): Piece => ({ key: newKey(), kind: "photo", photo, caption: "" }));
      if (picking.replace && one.kind === "photo") {
        setPiece(picking.at, { photo: one.photo });
        addAfter(picking.at, others, false);
      } else addAfter(picking.at === "end" ? null : picking.at, [one, ...others], false);
    }
    setPicking(null);
  }

  function send(published: boolean, said: string) {
    const { blocks, keys } = blocksOf(draft.pieces);
    const raw = { id, title: draft.title, summary: draft.summary, cover: draft.cover, blocks, date: day, published };
    const show = (found: Problems) => {
      // A block's problem stands under the piece it came from.
      const placed = Object.fromEntries(
        Object.entries(found).map(([field, text]) => [field.startsWith("block-") ? (keys[Number(field.slice(6))] ?? "blocks") : field, text]),
      );
      setProblems(placed);
      window.setTimeout(() => root.current?.querySelector(".error")?.scrollIntoView({ block: "center" }), 60);
    };
    setMessage("");
    const read = readPost({ ...raw, slug: "", savedAt: "" });
    const found = blocks.length > postLimits.blocks ? { blocks: `That is more than one post can hold (${postLimits.blocks} pieces). Make two posts of it.` } : read ? checkPost(read, today) : {};
    if (Object.keys(found).length > 0) return show(found);
    setProblems({});
    const sent = content;
    begin(async () => {
      const answer = await savePostAction(raw).catch(() => null);
      if (!answer) return setMessage("Not saved: the website could not be reached. Your words are safe on this device. Try again when you are connected.");
      if (answer.status === "invalid") return show(answer.problems);
      if (answer.status === "signed-out") return setMessage("Not saved: your sign-in has ended. Your words are safe on this device. Reload the page to sign in, and they will be here.");
      if (answer.status === "failed") return setMessage(answer.message);
      setJustOut(published && !stored?.published);
      setStored(answer.post);
      setSavedContent(sent);
      setOffer(null);
      keepBackup(id, null);
      say(said);
      if (published && !stored?.published) window.scrollTo({ top: 0 });
    });
  }

  function onDelete() {
    begin(async () => {
      const answer = stored ? await deletePostAction(id).catch(() => null) : { status: "saved" as const };
      if (answer?.status !== "saved") return setMessage("It could not be deleted. Reload the page and try again.");
      keepBackup(id, null);
      setSavedContent(content);
      say(`"${draft.title || "The post"}" is deleted.`);
      router.push("/admin/blog");
    });
  }

  const state = saving
    ? "Saving"
    : unsaved
      ? live
        ? "Changes not on the website yet"
        : "Not saved yet"
      : stored
        ? live
          ? ahead
            ? `Appears on ${plainDay(day)}`
            : "On the website"
          : "Draft saved"
        : "A new post";
  const untouched = !stored && !draft.title && !draft.cover && draft.pieces.every((piece) => (piece.kind === "photo" ? !piece.photo : !piece.text));
  const firstWords = draft.pieces.find((piece) => piece.kind !== "photo" && piece.text.trim())?.key ?? draft.pieces.find((piece) => piece.kind === "text")?.key;
  const leaf = dayParts(day);

  return (
    <div ref={root} className="write">
      {offer && (
        <div className="notice write-note">
          <p>
            <strong>This device has changes that were never saved</strong>, from {new Date(offer.at).toLocaleString("en-IN", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}.
          </p>
          <div className="row mt-3">
            <button
              type="button"
              className="btn btn-blue"
              onClick={() => {
                setDraft(offer.draft);
                setOffer(null);
              }}
            >
              Bring them back
            </button>
            <button type="button" className="btn btn-line" onClick={() => setOffer(null)}>
              Leave them out
            </button>
          </div>
        </div>
      )}

      {justOut && live && link && (
        <div className="done" role="status">
          <h2>{ahead ? `It will appear on ${longDay(day)}.` : "It is on the website. Now tell parents."}</h2>
          {!ahead && (
            <div className="row">
              <a href={shareLink(postMessage(stored?.title ?? "", `${site}${link}`))} className="btn btn-primary" {...external}>
                Send on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <CopyLink href={`${site}${link}`} className="btn btn-line" />
              <a href={link} className="btn btn-line" {...newTab}>
                Open the post<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          )}
        </div>
      )}

      {untouched && (
        <div className="write-starts" role="group" aria-label="Start from">
          <span>Start from</span>
          {(Object.keys(starts) as Start[]).map((name) => (
            <button key={name} type="button" className="step" onClick={() => set({ pieces: startPieces(name) })}>
              {starts[name].name}
            </button>
          ))}
        </div>
      )}

      <div className="sheet">
        <div className="post-top" data-tone={tone}>
          <div className="post-cover" data-empty={draft.cover ? undefined : ""}>
            {draft.cover ? (
              <>
                <PiecePhoto photo={draft.cover} library={library} />
                <div className="cover-tools">
                  <button type="button" className="step" onClick={() => setPicking({ at: "cover" })}>
                    Change the photo
                  </button>
                  <button type="button" className="step" onClick={() => set({ cover: null })}>
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <button type="button" className="cover-add" onClick={() => setPicking({ at: "cover" })}>
                Add the photo at the top
              </button>
            )}
          </div>
          <div className="post-slab">
            <p className="post-date">{plainDay(day)}</p>
            <Grow
              className="post-title"
              value={draft.title}
              placeholder="Write the title"
              aria-label="Title"
              aria-invalid={problems.title ? true : undefined}
              aria-describedby={problems.title ? "write-title-error" : undefined}
              maxLength={postLimits.title}
              onChange={(event) => set({ title: event.target.value.replace(/\n/g, " ") })}
            />
            {problems.title && (
              <p className="error" id="write-title-error">
                {problems.title}
              </p>
            )}
            <Grow
              className="post-summary"
              value={draft.summary}
              placeholder="A line under the title, if you like"
              aria-label="Line under the title, if you like"
              maxLength={postLimits.summary}
              onChange={(event) => set({ summary: event.target.value.replace(/\n/g, " ") })}
            />
          </div>
        </div>
        {draft.cover?.from === "upload" && (
          <ShownInPhoto id="write-cover" photo={draft.cover} problem={problems.cover} onChange={(cover) => set({ cover })} />
        )}

        <div className="post-main" data-tone={tone}>
          <div className="post-body">
            {draft.pieces.map((piece, index) => (
              <div key={piece.key} className="piece" data-kind={piece.kind}>
                {piece.kind === "photo" ? (
                  <figure className="post-photo">
                    {piece.photo ? (
                      <>
                        <PiecePhoto photo={piece.photo} library={library} />
                        <Grow
                          className="post-caption"
                          value={piece.caption}
                          placeholder="A caption, if you like"
                          aria-label="Caption"
                          maxLength={postLimits.caption}
                          onChange={(event) => setPiece(piece.key, { caption: event.target.value.replace(/\n/g, " ") })}
                        />
                        {piece.photo.from === "upload" && (
                          <ShownInPhoto id={`shown-${piece.key}`} photo={piece.photo} problem={problems[piece.key]} onChange={(photo) => setPiece(piece.key, { photo })} />
                        )}
                      </>
                    ) : (
                      <button type="button" className="photo-add" onClick={() => setPicking({ at: piece.key, replace: true })}>
                        {piece.hint ?? "Add photos"}
                      </button>
                    )}
                  </figure>
                ) : (
                  <Grow
                    className={piece.kind === "heading" ? "post-heading" : piece.kind === "item" ? "post-item" : piece.key === firstWords && index === 0 ? "post-words post-first" : "post-words"}
                    value={piece.text}
                    data-piece={piece.key}
                    placeholder={piece.hint ?? (piece.kind === "heading" ? "A heading" : piece.kind === "item" ? "A line of the list" : index === 0 ? "Write the post here. Enter starts a new paragraph." : "Go on writing")}
                    aria-label={piece.kind === "heading" ? "Heading" : piece.kind === "item" ? "Line of a list" : "Paragraph"}
                    maxLength={piece.kind === "heading" ? postLimits.heading : piece.kind === "item" ? postLimits.item : postLimits.text}
                    onChange={(event) => onWords(piece, event)}
                    onKeyDown={(event) => onKey(piece, event)}
                    onPaste={(event) => onPaste(piece, event)}
                  />
                )}
                <PieceMenu label={`Change ${piece.kind === "photo" ? "this photo" : piece.text ? `"${piece.text.slice(0, 40)}"` : "this empty line"}`}>
                  {piece.kind === "photo" ? (
                    <button type="button" onClick={() => setPicking({ at: piece.key, replace: true })}>
                      {piece.photo ? "Change the photo" : "Choose photos"}
                    </button>
                  ) : (
                    (
                      [
                        ["text", "Make it plain words"],
                        ["heading", "Make it a heading"],
                        ["item", "Make it a list"],
                      ] as const
                    )
                      .filter(([kind]) => kind !== piece.kind)
                      .map(([kind, name]) => (
                        <button key={kind} type="button" onClick={() => setPiece(piece.key, { kind })}>
                          {name}
                        </button>
                      ))
                  )}
                  <button type="button" onClick={() => addAfter(piece.key, [blank(newKey())])}>
                    Add words below
                  </button>
                  <button type="button" onClick={() => setPicking({ at: piece.key })}>
                    Add photos below
                  </button>
                  {index > 0 && (
                    <button type="button" onClick={() => move(piece.key, -1)}>
                      Move up
                    </button>
                  )}
                  {index < draft.pieces.length - 1 && (
                    <button type="button" onClick={() => move(piece.key, 1)}>
                      Move down
                    </button>
                  )}
                  <button type="button" className="danger" onClick={() => remove(piece, index)}>
                    Remove
                  </button>
                </PieceMenu>
              </div>
            ))}

            {problems.blocks && <p className="error">{problems.blocks}</p>}
            <div className="add-pieces" role="group" aria-label="Add to the end">
              <button type="button" className="step" onClick={() => addAfter(null, [blank(newKey())])}>
                Add words
              </button>
              <button type="button" className="step" onClick={() => addAfter(null, [{ key: newKey(), kind: "heading", text: "" }])}>
                Add a heading
              </button>
              <button type="button" className="step" onClick={() => addAfter(null, [{ key: newKey(), kind: "item", text: "" }])}>
                Add a list
              </button>
              <button type="button" className="step" onClick={() => setPicking({ at: "end" })}>
                Add photos
              </button>
            </div>
            <p className="write-tip">Put *stars* around words to make them bold, as in WhatsApp. A web address becomes a link by itself.</p>
          </div>

          <aside className="post-aside" aria-label="Day and state">
            <p className="post-leaf" aria-hidden="true">
              <span className="leaf-number">{leaf.day}</span>
              <span className="leaf-words">{leaf.month}</span>
              <span className="leaf-words">{leaf.year}</span>
            </p>
            <div className="field">
              <label htmlFor="write-day">Day of the post</label>
              <input id="write-day" type="date" className="input" value={draft.date} aria-invalid={problems.date ? true : undefined} onChange={(event) => set({ date: event.target.value })} />
              {problems.date && <p className="error">{problems.date}</p>}
              <p className="hint">{ahead ? "Published now, it waits and appears by itself on that day." : "Choose a later day and it appears by itself on that day."}</p>
            </div>
          </aside>
        </div>
      </div>

      <div className="write-end">
        {live && (
          <button type="button" className="text-button" disabled={saving} onClick={() => send(false, "It is off the website, and kept here as a draft.")}>
            Take it off the website
          </button>
        )}
        {sure ? (
          <span className="call-sure">
            Delete it for good, photos included?{" "}
            <button type="button" className="text-button" disabled={saving} onClick={onDelete}>
              Yes, delete
            </button>{" "}
            <button type="button" className="text-button" onClick={() => setSure(false)}>
              Keep it
            </button>
          </span>
        ) : (
          <button type="button" className="text-button call-delete" onClick={() => setSure(true)}>
            Delete this post
          </button>
        )}
      </div>

      <SaveBar
        state={state}
        tone={unsaved ? "unsaved" : stored ? undefined : "new"}
        time={!unsaved && stored?.savedAt && !saving ? savedAt(stored.savedAt) : undefined}
        problem={message}
      >
        {live ? (
          <button type="button" className="btn btn-green" disabled={saving || !unsaved} onClick={() => send(true, ahead ? `Saved. It appears on ${plainDay(day)}.` : "Saved. The website shows it now.")}>
            Save changes
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-line" disabled={saving || !unsaved} onClick={() => send(false, "Draft saved. Only the office can see it.")}>
              Save draft
            </button>
            <button type="button" className="btn btn-green" disabled={saving} onClick={() => send(true, ahead ? `It will appear on ${plainDay(day)}.` : "Published.")}>
              {ahead ? "Publish later" : "Publish"}
            </button>
          </>
        )}
      </SaveBar>

      {picking && <PhotoPicker library={library} many={picking.at !== "cover"} onPick={onPicked} onClose={() => setPicking(null)} />}
    </div>
  );
}

/** The time it was saved, in India: "3.12 pm". */
function savedAt(time: string) {
  const at = new Date(Date.parse(time) + 19_800_000);
  return clockText(at.toISOString().slice(11, 16));
}

function PiecePhoto({ photo, library }: { photo: PostPhoto; library: LibraryPhoto[] }) {
  if (photo.from === "upload") {
    // eslint-disable-next-line @next/next/no-img-element -- already sized when it was uploaded
    return <img src={uploadSmallHref(photo.upload)} alt={photo.alt} width={photo.upload.width} height={photo.upload.height} />;
  }
  const found = library.find((entry) => entry.id === photo.id);
  // eslint-disable-next-line @next/next/no-img-element -- already sized when the site was built
  return found ? <img src={found.src} alt={found.alt} style={{ objectPosition: found.focus }} /> : <p className="photo-gone">This photo is no longer on the website. Choose another.</p>;
}

/** What an uploaded photograph shows, for readers who cannot see it and for Google. */
function ShownInPhoto({
  id,
  photo,
  problem,
  onChange,
}: {
  id: string;
  photo: Extract<PostPhoto, { from: "upload" }>;
  problem?: string;
  onChange: (photo: PostPhoto) => void;
}) {
  return (
    <div className="shown-in">
      <label htmlFor={id}>What does this photo show?</label>
      <input
        id={id}
        className="input"
        value={photo.alt}
        maxLength={postLimits.alt}
        placeholder="Grade 5 students planting saplings by the gate"
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-error` : undefined}
        onChange={(event) => onChange({ ...photo, alt: event.target.value })}
      />
      {problem && (
        <p className="error" id={`${id}-error`}>
          {problem}
        </p>
      )}
    </div>
  );
}

/** Three small squares at the end of a line that open what can be done with it, in words. */
function PieceMenu({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Opened at the foot of the screen, it comes up from under the save bar.
    box.current?.querySelector(".piece-choices")?.scrollIntoView({ block: "nearest" });
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      box.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="piece-menu">
      <button type="button" className="piece-open" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        <span aria-hidden="true" />
      </button>
      {open && (
        <div className="piece-choices" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}
