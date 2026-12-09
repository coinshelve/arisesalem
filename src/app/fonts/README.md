# Fonts

Literata, latin subset, self-hosted as two fixed optical sizes. Both files were downloaded from Google Fonts (Literata v40) on 8 December 2026.

| File | Cut | Used for |
| --- | --- | --- |
| `literata-text.woff2` | Literata 24pt, weight axis 400 to 900 | Serif text and headings below about 48px |
| `literata-display-500.woff2` | Literata 72pt Medium, static | Headings and numbers from about 48px |

The variable font with an optical-size axis looked the same but made the browser build a separate font instance for every heading size, which doubled the first layout on phones. Two fixed cuts keep the display look for large type at a fraction of the cost. `src/app/layout.tsx` loads them with `next/font/local`; `src/app/globals.css` decides which classes use the display cut.

Source Sans 3 still comes through `next/font/google`, which also self-hosts it at build time.

## Licence

Copyright 2017 The Literata Project Authors (https://github.com/googlefonts/literata).

Literata is licensed under the SIL Open Font License, Version 1.1 (https://openfontlicense.org). The copyright and licence URL are also embedded in each file's name table. The fonts are not sold on their own and keep their original names.
