"use client";

import { useState } from "react";
import { voiceThemes, type VoicePart, type VoiceThemeId } from "@/content/voices";
import { reveal } from "@/lib/motion";
import { useHydrated } from "@/lib/useHydrated";

export type VoiceView = { name: string; parts: VoicePart[] };

function joinNames(names: string[]) {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/**
 * Four parents' comments, all on show at once, with every phrase that speaks to a theme
 * underlined in the logo yellow. The list of themes says how many comments mention each.
 * A theme under the mouse, or chosen, keeps only its own phrases marked, so a reader can see
 * where different families say the same thing. Without JavaScript the comments are shown
 * with their phrases marked and no list.
 */
export function Voices({ voices }: { voices: VoiceView[] }) {
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState<VoiceThemeId | null>(null);
  const [pointed, setPointed] = useState<VoiceThemeId | null>(null);
  const focus = pointed ?? chosen;
  const mentions = (voice: VoiceView, theme: VoiceThemeId) => voice.parts.some((part) => part.theme === theme);
  const named = focus ? voices.filter((voice) => mentions(voice, focus)).map((voice) => voice.name) : [];

  return (
    <div className="voices" data-enhanced={hydrated ? "" : undefined} data-focus={hydrated ? (focus ?? undefined) : undefined}>
      <div className="voice-index">
        <p className="voice-index-title" id="voice-themes-title">
          What they mention
        </p>
        <ul className="voice-keys" aria-labelledby="voice-themes-title">
          {voiceThemes.map((theme) => (
            <li key={theme.id}>
              <button
                type="button"
                aria-pressed={chosen === theme.id}
                onClick={() => setChosen(chosen === theme.id ? null : theme.id)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setPointed(theme.id);
                }}
                onPointerLeave={() => setPointed(null)}
              >
                <span className="voice-key-label">{theme.label}</span>
                <span className="voice-key-count">
                  {voices.filter((voice) => mentions(voice, theme.id)).length} of {voices.length}
                  <span className="sr-only"> comments</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="voice-who" aria-live="polite">
          {focus && `Mentioned by ${joinNames(named)}${joinNames(named).endsWith(".") ? "" : "."}`}
        </p>
      </div>

      <div className="voice-list" {...reveal("draw")}>
        {voices.map((voice) => (
          <figure key={voice.name} className="voice" data-match={focus && mentions(voice, focus) ? "" : undefined}>
            <blockquote>
              <p>
                {voice.parts.map((part, index) =>
                  part.theme ? (
                    <span key={index} className="voice-phrase" data-theme={part.theme}>
                      {part.text}
                    </span>
                  ) : (
                    part.text
                  ),
                )}
              </p>
            </blockquote>
            <figcaption className="voice-name">{voice.name}, parent</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
