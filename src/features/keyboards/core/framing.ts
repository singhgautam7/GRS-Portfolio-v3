/**
 * Where the full hero board sits (pure, no three.js: HeroKeyboard also uses it to place the hint
 * line). The design frame is 1440×900: board centre at 77% of the width, camera distance 49 (20°
 * vertical FOV). On narrower heroes the board would run into the text column, so it first shifts
 * right and then shrinks, never cutting off more of itself than the design already does at 1440.
 */
const NATURAL_CX = 0.77;
const HALF_U = 8.9; // projected half-width of the board (u), incl. its yaw
const DIST = 49;
const FOV_TAN = Math.tan((20 / 2) * (Math.PI / 180));
const MAX_CUT = 0.14;

export interface BoardFrame {
  /** Camera distance. */
  dist: number;
  /** View offset x as a fraction of the width (negative shifts the scene right). */
  ox: number;
  /** Left edge of the board in px. */
  left: number;
}

export function boardFrame(cw: number, ch: number, reserve: number): BoardFrame {
  const half0 = (HALF_U * ch) / (2 * DIST * FOV_TAN);
  const natRight = NATURAL_CX * cw + half0;
  let half = half0;
  let cx = Math.max(NATURAL_CX * cw, reserve + half);
  // Too far off the right edge: shrink until no more is cut than the design cuts (or at 1440 already).
  if (cx + half > Math.max(natRight, cw + 2 * half * MAX_CUT)) {
    half = (cw - reserve) / (2 * (1 - MAX_CUT));
    cx = reserve + half;
  }
  return { dist: (DIST * half0) / half, ox: -(cx - cw / 2) / cw, left: cx - half };
}
