import type { Node } from "@xyflow/react";
import type { components } from "../api/generated/schema";

/** A node's config, as the API contract defines it: one shape per node type. */
export type NodeConfig = components["schemas"]["WorkflowNode"]["config"];

// Taken from the API contract, so a fifth node type is a type error wherever kinds are mapped.
export type NodeKind = NodeConfig["type"];

// React Flow's own node type. `label` is what its default node component renders.
// The node's kind is `config.type`, so the two can never disagree.
export type EditorNode = Node<{ label: string; config: NodeConfig }>;
