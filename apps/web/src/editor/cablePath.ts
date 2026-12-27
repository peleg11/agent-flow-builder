import type { XYPosition } from "@xyflow/react";

// Half of --jack-size in tokens.css.
const jackRadius = 13;
const maxSag = 34;

/**
 * An SVG path that leaves a jack sideways and hangs a little, like a real cable. A short or a
 * steep cable hangs less.
 */
export const cablePath = (source: XYPosition, target: XYPosition): string => {
  // React Flow gives the jacks' outer edges. Ending under their middles leaves no gap.
  const startX = source.x - jackRadius;
  const endX = target.x + jackRadius;
  const distance = Math.abs(endX - startX);
  const reach = distance * 0.4;
  const sag = Math.max(
    0,
    Math.min(maxSag, distance / 4) - Math.abs(target.y - source.y) / 4,
  );
  return [
    `M${String(startX)} ${String(source.y)}`,
    `C${String(startX + reach)} ${String(source.y + sag)}`,
    `${String(endX - reach)} ${String(target.y + sag)}`,
    `${String(endX)} ${String(target.y)}`,
  ].join(" ");
};
