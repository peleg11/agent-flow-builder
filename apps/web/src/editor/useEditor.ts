import {
  addEdge,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
  useReactFlow,
  useViewportStore,
  type Viewport,
  type XYPosition,
} from "@xyflow/react";
import { useAtom, useStore } from "jotai";
import { edgesAtom, nodesAtom } from "./atoms";
import type { EditorNode, NodeConfig, NodeKind } from "./editor.types";
import { emptyConfigs, nodeKindLabels } from "./nodeKinds";

const nodeSpacing = 100;
// React Flow's default node size, before it measures one.
const nodeWidth = 150;
const nodeHeight = 40;
// Keeps the first node's top handle clear of the canvas edge.
const canvasMargin = 40;

/** The canvas's nodes and edges, and every way to change them. */
export function useEditor() {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [edges, setEdges] = useAtom(edgesAtom);
  const store = useStore();
  const { fitView, getViewport } = useReactFlow();
  const canvasWidth = useViewportStore((state) => state.width);
  const canvasHeight = useViewportStore((state) => state.height);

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
    const id = newNodeId();
    // The store, not `nodes`, so two adds before a re-render still stack.
    const position = {
      x: canvasMargin,
      y: belowLowestNode(store.get(nodesAtom)),
    };
    setNodes((current) => [
      ...current,
      {
        id,
        position,
        data: { label: nodeKindLabels[kind], config: emptyConfigs[kind] },
        // Screen readers announce a node by this name; React Flow doesn't use the label for it.
        ariaLabel: nodeKindLabels[kind],
      },
    ]);
    // Otherwise a node added outside the visible canvas looks like the click did nothing.
    // Pans only then, at the current zoom, so the canvas doesn't jump on every add.
    const viewport = getViewport();
    if (!isInView(position, viewport, canvasWidth, canvasHeight)) {
      const { zoom } = viewport;
      void fitView({
        nodes: [{ id }],
        minZoom: zoom,
        maxZoom: zoom,
        duration: 200,
      });
    }
  };

  const updateConfig = (id: string, config: NodeConfig) => {
    setNodes((current) =>
      current.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, config } } : node,
      ),
    );
  };

  // Only one node at a time: with several selected, which one the form edits would be a guess.
  const selected = nodes.filter((node) => node.selected);
  const selectedNode = selected.length === 1 ? selected[0] : undefined;

  return {
    nodes,
    edges,
    selectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    updateConfig,
  };
}

/** Whether a node at this flow position fits inside the visible canvas. */
export function isInView(
  position: XYPosition,
  { x, y, zoom }: Viewport,
  canvasWidth: number,
  canvasHeight: number,
): boolean {
  // The viewport's x and y are where the flow's origin sits on screen, so flip and scale them.
  const left = -x / zoom;
  const top = -y / zoom;
  return (
    position.x >= left &&
    position.y >= top &&
    position.x + nodeWidth <= left + canvasWidth / zoom &&
    position.y + nodeHeight <= top + canvasHeight / zoom
  );
}

// crypto.randomUUID exists only on HTTPS and localhost. getRandomValues works on any origin,
// such as the dev server opened from a phone over the LAN.
function newNodeId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

// Each new node goes under the others, so it never lands on top of one, even after deletions.
function belowLowestNode(nodes: EditorNode[]): number {
  return nodes.reduce(
    (lowest, node) => Math.max(lowest, node.position.y + nodeSpacing),
    canvasMargin,
  );
}
