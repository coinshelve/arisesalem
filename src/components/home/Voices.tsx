import type { VoicePart } from "@/content/voices";
import { reveal } from "@/lib/motion";

export type VoiceView = { name: string; parts: VoicePart[] };

/** Four parents' comments, all on show at once, with what they praise marked as with a highlighter pen. */
export function Voices({ voices }: { voices: VoiceView[] }) {
  return (
    <div className="voice-list" {...reveal("draw")}>
      {voices.map((voice) => (
        <figure key={voice.name} className="voice">
          <blockquote>
            <p>
              {voice.parts.map((part, index) =>
                part.theme ? (
                  <span key={index} className="voice-phrase">
                    {part.text}
                  </span>
                ) : (
                  part.text
                ),
              )}
            </p>
          </blockquote>
          <figcaption className="voice-name">
            <strong>{voice.name}</strong>, parent
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
