// Half of --jack-size in tokens.css.
const jackRadius = 13;
const maxSag = 34;

/**
 * An SVG path that leaves a jack sideways and hangs a little, like a real cable. A short or a
 * steep cable hangs less.
 */
export const cablePath = (
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
): string => {
  // React Flow gives the jacks' outer edges. Ending under their middles leaves no gap.
  const startX = sourceX - jackRadius;
  const endX = targetX + jackRadius;
  const distance = Math.abs(endX - startX);
  const reach = distance * 0.4;
  const sag = Math.max(
    0,
    Math.min(maxSag, distance / 4) - Math.abs(targetY - sourceY) / 4,
  );
  return [
    `M${String(startX)} ${String(sourceY)}`,
    `C${String(startX + reach)} ${String(sourceY + sag)}`,
    `${String(endX - reach)} ${String(targetY + sag)}`,
    `${String(endX)} ${String(targetY)}`,
  ].join(" ");
};
