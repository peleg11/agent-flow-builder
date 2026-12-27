import type { XYPosition } from "@xyflow/react";
import { expect, test } from "vitest";
import { cablePath } from "./cablePath";

const source = { x: 100, y: 100 };

// How far the curve is pulled below its start: the y of the path's first control point.
const sagTo = (target: XYPosition) => {
  const [, controlY] = /C\S+ (\S+)/.exec(cablePath(source, target)) ?? [];
  return Number(controlY) - source.y;
};

test("runs from the middle of one jack to the middle of the other", () => {
  const path = cablePath(source, { x: 400, y: 200 });

  expect(path).toMatch(/^M87 100 /);
  expect(path).toMatch(/ 413 200$/);
});

test("a short or a steep cable hangs less than a long level one", () => {
  const longAndLevel = sagTo({ x: 500, y: 100 });

  expect(longAndLevel).toBe(34);
  expect(sagTo({ x: 150, y: 100 })).toBeLessThan(longAndLevel);
  expect(sagTo({ x: 500, y: 150 })).toBeLessThan(longAndLevel);
  // Never pulled upwards, however steep.
  expect(sagTo({ x: 500, y: 900 })).toBe(0);
});
