import type { components } from "../api/generated/schema";

/** A node's config, as the API contract defines it: one shape per node type. */
export type NodeConfig = components["schemas"]["WorkflowNode"]["config"];

// Taken from the API contract, so a fifth node type is a type error in the maps below.
export type NodeKind = NodeConfig["type"];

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
