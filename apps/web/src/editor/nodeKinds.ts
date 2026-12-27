import { type NodeConfig, NodeKind } from "./editor.types";

export const nodeKindLabels: Record<NodeKind, string> = {
  llm: "LLM call",
  mcp: "MCP tool",
  branch: "Branch",
  transform: "Transform",
};

/** What each kind is for, in the words of someone building a workflow. */
export const nodeKindDescriptions: Record<NodeKind, string> = {
  llm: "Ask a model to read, write or decide.",
  mcp: "Use a tool from a connected server.",
  branch: "Send work down one of two paths.",
  transform: "Reshape data between steps.",
};

// Maps each kind to its own config shape, so `emptyConfigs.llm` must be an LlmConfig.
// Shared between nodes, which is safe because configs are only ever replaced, never mutated.
export const emptyConfigs: { [C in NodeConfig as C["type"]]: C } = {
  llm: { type: NodeKind.Llm, model: "", prompt: "" },
  mcp: { type: NodeKind.Mcp, server: "", tool: "", arguments: {} },
  branch: { type: NodeKind.Branch, condition: "" },
  transform: { type: NodeKind.Transform, expression: "" },
};
