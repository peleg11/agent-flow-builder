import type { components } from "../api/generated/schema";

// Taken from the API contract, so a fifth node type is a type error in the labels below.
export type NodeKind = components["schemas"]["WorkflowNode"]["config"]["type"];

export const nodeKindLabels: Record<NodeKind, string> = {
  llm: "LLM call",
  mcp: "MCP tool",
  branch: "Branch",
  transform: "Transform",
};
