/**
 * How far the card on slide 3 leans towards the pointer.
 * The pointer is measured against a box that does not turn. The first version measured the card itself:
 * a card that turns gets narrower on the screen, the same pointer then counts as further away, and the card turned over.
 * The angles have a limit, so no position of the pointer can turn the card over.
 * The light on the card does not move: it is a part of the card, and it turns with the card.
 */

/** The largest lean in degrees: `x` is the turn around the horizontal axis, `y` around the vertical axis. */
export const TILT_LIMIT = { x: 8, y: 12 } as const;

export interface Tilt {
  /** Turn around the horizontal axis, in degrees. */
  x: number;
  /** Turn around the vertical axis, in degrees. */
  y: number;
}

interface Point {
  x: number;
  y: number;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A position between -1 and 1: 0 is the centre of the box, and each value past an edge counts as the edge. */
function share(position: number, start: number, size: number): number {
  // Without a real box, there is no centre to lean from. A pointer without a position leans nowhere.
  if (!Number.isFinite(start) || !Number.isFinite(size) || size <= 0 || Number.isNaN(position)) return 0;
  const value = (position - (start + size / 2)) / (size / 2);
  // A box so thin or so far away that the arithmetic breaks gives no lean either. A property test found such a box.
  if (Number.isNaN(value)) return 0;
  return Math.min(Math.max(value, -1), 1);
}

/** The lean of the card for a pointer at `pointer`. `box` is the area of the card before any turn. */
export function tilt(pointer: Point, box: Box): Tilt {
  const across = share(pointer.x, box.left, box.width);
  const down = share(pointer.y, box.top, box.height);
  // `+ 0` makes a negative zero a plain zero.
  return { x: -down * TILT_LIMIT.x + 0, y: across * TILT_LIMIT.y + 0 };
}
