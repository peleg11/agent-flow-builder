import { expect, test } from "vitest";
import { parseArguments } from "./parseArguments";

test("accepts a JSON object", () => {
  expect(parseArguments('{"query": "cats", "limit": 3}')).toEqual({
    ok: true,
    value: { query: "cats", limit: 3 },
  });
});

test("treats an empty field as no arguments", () => {
  expect(parseArguments("  ")).toEqual({ ok: true, value: {} });
});

test.each(["{", "query: cats"])("rejects text that isn't JSON: %s", (text) => {
  expect(parseArguments(text)).toMatchObject({ ok: false });
});

test.each(["[1, 2]", '"cats"', "3", "null"])(
  "rejects JSON that isn't an object: %s",
  (text) => {
    expect(parseArguments(text)).toMatchObject({ ok: false });
  },
);
