/**
 * Head and shoulders in the tones of the block it stands on (--figure-body, --figure-neck and
 * --figure-face). Stands in for a photograph that has not been uploaded yet.
 */
export function DrawnFigure({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 400 500" className={className} aria-hidden="true" focusable="false">
      <path d="M36 500c0-92 58-146 120-160h88c62 14 120 68 120 160z" fill="var(--figure-body)" />
      <path d="M156 340h88l-44 62z" fill="var(--color-white)" />
      <path d="M164 262h72v74c0 14-20 34-36 34s-36-20-36-34z" fill="var(--figure-neck)" />
      <ellipse cx="200" cy="200" rx="74" ry="92" fill="var(--figure-face)" />
    </svg>
  );
}
