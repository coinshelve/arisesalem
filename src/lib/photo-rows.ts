/**
 * Sets an album in rows that fill the width exactly, every photograph uncropped and as tall as its
 * neighbours, so none is left alone beside a hole. Worked out on the server, once for phones and
 * once for wide screens; globals.css (.shots) turns the numbers into widths.
 */
export type Spot = {
  /** How many photographs share the row. */
  count: number;
  /** The part of the row's width this one takes. */
  share: number;
};

type Sized = { width: number; height: number };

const shape = (photo: Sized) => photo.width / photo.height;

function spots(photos: Sized[], rows: number[]): Spot[] {
  let next = 0;
  return rows.flatMap((count) => {
    const row = photos.slice(next, (next += count));
    const whole = row.reduce((sum, photo) => sum + shape(photo), 0);
    return row.map((photo) => ({ count, share: shape(photo) / whole }));
  });
}

/** Rows of three and four, the shorter rows first. An album with small files keeps them small: up to six to a row. */
export function wideRows(photos: Sized[]): Spot[] {
  if (photos.length === 1) return [{ count: 1, share: 0.5 }];
  const most = photos.some((photo) => Math.max(photo.width, photo.height) < 700) ? 6 : 4;
  const rows = Math.ceil(photos.length / most);
  const least = Math.floor(photos.length / rows);
  const longer = photos.length % rows;
  return spots(
    photos,
    Array.from({ length: rows }, (_, index) => (index < rows - longer ? least : least + 1)),
  );
}

/** Pairs. When one is left over, the first wide photograph that can have a row to itself gets it. */
export function phoneRows(photos: Sized[]): Spot[] {
  const pairs: number[] = Array(Math.floor(photos.length / 2)).fill(2);
  if (photos.length % 2 === 0) return spots(photos, pairs);
  const alone = photos.findIndex((photo, index) => index % 2 === 0 && shape(photo) >= 1.2);
  if (alone < 0) return spots(photos, photos.length > 1 ? [3, ...pairs.slice(1)] : [1]);
  return spots(photos, [...pairs.slice(0, alone / 2), 1, ...pairs.slice(alone / 2)]);
}
