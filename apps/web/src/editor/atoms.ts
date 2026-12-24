import type { Edge } from "@xyflow/react";
import { atom } from "jotai";
import type { EditorNode } from "./editor.types";

export const nodesAtom = atom<EditorNode[]>([]);
export const edgesAtom = atom<Edge[]>([]);
