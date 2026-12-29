/** What a new post can start from: the questions a reader would ask, waiting to be written over. */
export const starts = {
  event: {
    name: "An event",
    pieces: [
      { kind: "text", hint: "What happened, where and when, in one or two sentences." },
      { kind: "photo", hint: "Add photos of the day" },
      { kind: "heading", hint: "The moment everyone will remember" },
      { kind: "text", hint: "Who took part, and what they did." },
      { kind: "text", hint: "Thank the people who made it possible." },
    ],
  },
  win: {
    name: "A win",
    pieces: [
      { kind: "text", hint: "Who won, what, and where. Put the student's name and class first." },
      { kind: "photo", hint: "Add a photo of the winners" },
      { kind: "text", hint: "How they prepared, and who coached them." },
    ],
  },
  reminder: {
    name: "A reminder for parents",
    pieces: [
      { kind: "text", hint: "What parents need to know, in one sentence." },
      { kind: "item", hint: "What to bring or do" },
      { kind: "item", hint: "By which day" },
      { kind: "text", hint: "Whom to ask, and when the office is open." },
    ],
  },
} as const;

export type Start = keyof typeof starts;
export const isStart = (value: unknown): value is Start => typeof value === "string" && Object.hasOwn(starts, value);
