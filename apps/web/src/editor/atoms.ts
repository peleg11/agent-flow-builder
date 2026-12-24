import type { Edge, Node } from "@xyflow/react";
import { atom } from "jotai";
import type { NodeConfig } from "./nodeKinds";

// React Flow's own node type. `label` is what its default node component renders.
// The node's kind is `config.type`, so the two can never disagree.
export type EditorNode = Node<{ label: string; config: NodeConfig }>;

export const nodesAtom = atom<EditorNode[]>([]);
export const edgesAtom = atom<Edge[]>([]);
