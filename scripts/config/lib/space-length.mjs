/**
 * How long each space of a route would be drawn if a path `total` board units long were cut into
 * `count` spaces. The sums are those of `routeSpaces` in packages/game-data/src/board-geometry.ts,
 * which is the one that draws the board; for a straight path the two agree exactly, and a test in
 * packages/game-data/tests keeps them so. A bent path has a little taken off instead of its measured
 * curvature, because a map source decides lengths before it has the final waypoints.
 */
export function spaceLength(total, count, bent) {
  const endClearance = Math.min(38, Math.max(24, total * 0.14) + (bent ? 3 : 0));
  const usable = Math.max(36, total - endClearance * 2);
  const gap = Math.max(16, Math.min(22, usable / Math.max(4, count * 2.4)));
  return (usable - gap * (count - 1)) / count;
}
