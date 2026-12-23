import {
  addEdge,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
} from "@xyflow/react";
import { useAtom } from "jotai";
import { edgesAtom, nodesAtom, type EditorNode } from "./atoms";
import { nodeKindLabels, type NodeKind } from "./nodeKinds";

const nodeSpacing = 100;
// Keeps the first node's top handle clear of the canvas edge.
const canvasMargin = 40;

/** The canvas's nodes and edges, and every way to change them. */
export function useEditor() {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [edges, setEdges] = useAtom(edgesAtom);

  // React Flow reports moves, selections and deletions as a changeset; applying it is the whole job.
  const onNodesChange: OnNodesChange<EditorNode> = (changes) => {
    setNodes((current) => changes.applyTo(current));
  };
  const onEdgesChange: OnEdgesChange = (changes) => {
    setEdges((current) => changes.applyTo(current));
  };
  const onConnect: OnConnect = (connection) => {
    setEdges((current) => addEdge(connection, current));
  };

  const addNode = (kind: NodeKind) => {
    setNodes((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        position: { x: canvasMargin, y: belowLowestNode(current) },
        data: { kind, label: nodeKindLabels[kind] },
        // Screen readers announce a node by this name; React Flow doesn't use the label for it.
        ariaLabel: nodeKindLabels[kind],
      },
    ]);
  };

  return { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode };
}

// Each new node goes under the others, so it never lands on top of one, even after deletions.
function belowLowestNode(nodes: EditorNode[]): number {
  return nodes.reduce(
    (lowest, node) => Math.max(lowest, node.position.y + nodeSpacing),
    canvasMargin,
  );
}
