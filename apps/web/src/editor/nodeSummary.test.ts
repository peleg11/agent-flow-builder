import { expect, test } from "vitest";
import { emptyConfigs } from "./nodeKinds";
import { nodeSummary } from "./nodeSummary";

test("summarises a node by the setting that matters most for its kind", () => {
  expect(nodeSummary({ ...emptyConfigs.llm, model: "some-model" })).toBe(
    "some-model",
  );
  expect(
    nodeSummary({ ...emptyConfigs.mcp, server: "crm", tool: "find" }),
  ).toBe("crm.find");
});

test("says what is missing from a node that isn't set up", () => {
  expect(nodeSummary(emptyConfigs.mcp)).toBe("No tool yet");
  expect(nodeSummary({ ...emptyConfigs.mcp, server: "crm" })).toBe(
    "No tool yet",
  );
  expect(nodeSummary(emptyConfigs.branch)).toBe("No condition yet");
});
