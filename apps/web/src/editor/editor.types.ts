import type { Node } from "@xyflow/react";
import type { components } from "../api/generated/schema";

/** A node's config, as the API contract defines it: one shape per node type. */
export type NodeConfig = components["schemas"]["WorkflowNode"]["config"];

// Taken from the API contract, so a fifth node type is a type error wherever kinds are mapped.
export type NodeKind = NodeConfig["type"];

// Used like an enum: `NodeKind.Llm`. Not a TypeScript `enum`, because the contract's kinds are
// plain strings: TypeScript won't assign those to an enum, or see that a switch covers them all.
export const NodeKind = {
  Llm: "llm",
  Mcp: "mcp",
  Branch: "branch",
  Transform: "transform",
} as const satisfies Record<string, NodeKind>;

// React Flow's own node type. `label` is what its default node component renders.
// The node's kind is `config.type`, so the two can never disagree.
export type EditorNode = Node<{ label: string; config: NodeConfig }>;
