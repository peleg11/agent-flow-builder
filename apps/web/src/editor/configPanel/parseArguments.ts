import type { McpArguments, ParsedArguments } from "./configPanel.types";

/** Parses the MCP tool arguments the user typed, which must be a JSON object. */
export const parseArguments = (text: string): ParsedArguments => {
  // A cleared field means "no arguments", not a mistake.
  if (text.trim() === "") {
    return { ok: true, value: {} };
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, error: "This isn't valid JSON yet." };
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {
      ok: false,
      error: 'Arguments need to be a JSON object, such as {"query": "cats"}.',
    };
  }
  // JSON.parse only makes JSON values, and the checks above leave only an object of them.
  return { ok: true, value: value as McpArguments };
};
