import type { Edge, Node } from "@xyflow/react";
import { atom } from "jotai";
import type { NodeKind } from "./nodeKinds";

// React Flow's own node type. `label` is what its default node component renders.
export type EditorNode = Node<{ kind: NodeKind; label: string }>;

export const nodesAtom = atom<EditorNode[]>([]);
export const edgesAtom = atom<Edge[]>([]);
