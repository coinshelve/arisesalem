import { Fragment, type CSSProperties } from "react";

/**
 * Sets a heading word by word so each word can rise into place in turn. The words stay
 * ordinary text separated by ordinary spaces, so the heading reads and copies normally.
 * Join words that must stay together with a non-breaking space.
 */
export function Words({ text, offset = 0 }: { text: string; offset?: number }) {
  const words = text.split(" ");
  return words.map((word, index) => (
    <Fragment key={index}>
      <span className="w">
        <span style={{ "--i": index + offset } as CSSProperties}>{word}</span>
      </span>
      {index < words.length - 1 && " "}
    </Fragment>
  ));
}
