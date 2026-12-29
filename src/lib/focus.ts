/**
 * Puts focus back on whatever opened a pop-up. After a tap or a click no frame is drawn around it:
 * Safari would add one, and on a phone that looks like a mistake. With a keyboard the frame shows.
 */
export function returnFocus(to: HTMLElement, { byPointer, scroll = false }: { byPointer: boolean; scroll?: boolean }) {
  // Browsers that do not know `focusVisible` decide for themselves, as they always have.
  const options: FocusOptions & { focusVisible?: boolean } = { preventScroll: !scroll };
  if (byPointer) options.focusVisible = false;
  to.focus(options);
}

/** True for a tap or a mouse click, false when Enter or the space bar did it. */
export const isPointer = (event: { detail: number }) => event.detail > 0;
