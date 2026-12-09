/**
 * Comments published on the school's previous website under "What Our Parents Say".
 * They are quoted without change except that one duplicated sentence has been dropped
 * from the first. Please confirm each family's permission (docs/content-register.md).
 *
 * Each comment also lists the phrases in it that speak to a theme. A phrase must appear in
 * the text exactly as written; the home page underlines it when its theme is chosen.
 */

export const voiceThemes = [
  { id: "teachers", label: "The teachers" },
  { id: "attention", label: "Care for each child" },
  { id: "balance", label: "Studies and activities" },
  { id: "growth", label: "Confidence and progress" },
  { id: "place", label: "The school itself" },
] as const;

export type VoiceThemeId = (typeof voiceThemes)[number]["id"];

export type Voice = {
  name: string;
  text: string;
  phrases: Array<{ theme: VoiceThemeId; text: string }>;
};

export const parentVoices: Voice[] = [
  {
    name: "Vimal Prasad",
    text: "Very happy with the overall environment at ARISE Salem. The teachers and staff are very supportive, and they give individual attention to each child.",
    phrases: [
      { theme: "place", text: "the overall environment at ARISE Salem" },
      { theme: "teachers", text: "The teachers and staff are very supportive" },
      { theme: "attention", text: "they give individual attention to each child" },
    ],
  },
  {
    name: "Gaius Sampath",
    text: "The best decision we made for our child was enrolling at ARISE Salem. The school provides a well-balanced approach with both academics and extracurricular activities. I can already see my child becoming more confident and independent.",
    phrases: [
      { theme: "balance", text: "a well-balanced approach with both academics and extracurricular activities" },
      { theme: "growth", text: "my child becoming more confident and independent" },
    ],
  },
  {
    name: "Pusha P.",
    text: "ARISE Salem has been an excellent choice for my child. The teachers and staff are very approachable, and I can tell they care about my child's growth both academically and socially. Very happy with the school's atmosphere.",
    phrases: [
      { theme: "teachers", text: "The teachers and staff are very approachable" },
      { theme: "attention", text: "they care about my child's growth" },
      { theme: "balance", text: "both academically and socially" },
      { theme: "place", text: "the school's atmosphere" },
    ],
  },
  {
    name: "Sudha Princely",
    text: "We moved to Salem specifically for ARISE Salem, and it has been a great experience. The teachers are experienced, and the facilities are excellent. My child has made remarkable progress in the short time we’ve been here.",
    phrases: [
      { theme: "teachers", text: "The teachers are experienced" },
      { theme: "place", text: "the facilities are excellent" },
      { theme: "growth", text: "My child has made remarkable progress" },
    ],
  },
];

export type VoicePart = { text: string; theme?: VoiceThemeId };

/** Splits a comment into plain text and themed phrases, in reading order. */
export function voiceParts(voice: Voice): VoicePart[] {
  const found = voice.phrases
    .map((phrase) => ({ ...phrase, at: voice.text.indexOf(phrase.text) }))
    .sort((a, b) => a.at - b.at);
  const parts: VoicePart[] = [];
  let cursor = 0;
  for (const phrase of found) {
    if (phrase.at < cursor) {
      throw new Error(`"${phrase.text}" is not in ${voice.name}'s comment, or overlaps another phrase.`);
    }
    if (phrase.at > cursor) parts.push({ text: voice.text.slice(cursor, phrase.at) });
    parts.push({ text: phrase.text, theme: phrase.theme });
    cursor = phrase.at + phrase.text.length;
  }
  if (cursor < voice.text.length) parts.push({ text: voice.text.slice(cursor) });
  return parts;
}
