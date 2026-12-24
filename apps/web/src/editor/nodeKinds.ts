import type { NodeConfig, NodeKind } from "./editor.types";

export const nodeKindLabels: Record<NodeKind, string> = {
  llm: "LLM call",
  mcp: "MCP tool",
  branch: "Branch",
  transform: "Transform",
};

// Maps each kind to its own config shape, so `emptyConfigs.llm` must be an LlmConfig.
// Shared between nodes, which is safe because configs are only ever replaced, never mutated.
export const emptyConfigs: { [C in NodeConfig as C["type"]]: C } = {
  llm: { type: "llm", model: "", prompt: "" },
  mcp: { type: "mcp", server: "", tool: "", arguments: {} },
  branch: { type: "branch", condition: "" },
  transform: { type: "transform", expression: "" },
};
