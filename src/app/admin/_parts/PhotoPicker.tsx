"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { PhotoProblem, uploadPhoto } from "./photo-upload";
import type { PostPhoto } from "@/lib/blog";
import type { LibraryPhoto } from "@/lib/media";

/**
 * Where a photograph comes from: this phone or computer, or the school's own already on the
 * website. Shown over the page while one is being chosen. With `many`, several can be taken from
 * the phone at once, which is how photographs of an event arrive.
 */
export function PhotoPicker({
  library = [],
  many = false,
  most,
  onPick,
  onClose,
}: {
  library?: LibraryPhoto[];
  many?: boolean;
  /** The longest side it is kept at, in pixels */
  most?: number;
  onPick: (photos: PostPhoto[]) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [wanted, setWanted] = useState("");
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const box = dialog.current;
    if (box && !box.open) box.showModal();
  }, []);

  async function onFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    if (files.length === 0) return;
    setProblem("");
    const photos: PostPhoto[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setBusy(files.length > 1 ? `Sending photo ${index + 1} of ${files.length}` : "Sending the photo");
        photos.push({ from: "upload", upload: await uploadPhoto(file, most), alt: "" });
      }
      onPick(photos);
    } catch (error) {
      setProblem(error instanceof PhotoProblem ? error.message : "The photo could not be used. Try another one.");
      setBusy("");
      // Those that did arrive are kept.
      if (photos.length > 0) onPick(photos);
    }
  }

  const words = wanted.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = library.filter((photo) => words.every((word) => photo.alt.toLowerCase().includes(word)));

  return (
    <dialog ref={dialog} className="picker" aria-labelledby="picker-title" onClose={onClose} onCancel={(event) => busy && event.preventDefault()}>
      <div className="picker-head">
        <h2 id="picker-title">{many ? "Add photos" : "Choose a photo"}</h2>
        <button type="button" className="btn btn-line" disabled={Boolean(busy)} onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>

      <div className="picker-own">
        <input id="picker-file" type="file" accept="image/jpeg,image/png,image/webp" multiple={many} disabled={Boolean(busy)} onChange={onFiles} className="picker-file" />
        <label htmlFor="picker-file" className="btn btn-blue" data-busy={busy ? "" : undefined}>
          {busy || "From this phone or computer"}
        </label>
        <p>Only photos the school may publish. Where a child can be recognised, the parents have to have agreed.</p>
        <p role="status" className="sr-only">
          {busy}
        </p>
        {problem && (
          <p className="error" role="alert">
            {problem}
          </p>
        )}
      </div>

      {library.length > 0 && (
        <>
          <div className="picker-find">
            <h3 id="picker-library">Or one already on the website</h3>
            <input
              type="search"
              className="input"
              aria-label="Find a photo by what it shows"
              placeholder="Chess, laboratory, kindergarten"
              value={wanted}
              onChange={(event) => setWanted(event.target.value)}
            />
          </div>
          <ul className="picker-photos" aria-labelledby="picker-library">
            {shown.map((photo) => (
              <li key={photo.id}>
                <button type="button" disabled={Boolean(busy)} onClick={() => onPick([{ from: "library", id: photo.id }])}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized when the site was built */}
                  <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" style={{ backgroundColor: photo.color, objectPosition: photo.focus }} />
                </button>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p>No photo here shows that.</p>}
        </>
      )}
    </dialog>
  );
}
