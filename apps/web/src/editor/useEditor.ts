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

// The same sizes as in tokens.css. The palette and the config panel float over the canvas, so
// their room (width plus margins) is not free for nodes.
const nodeWidth = 214;
const nodeHeight = 148;
const paletteRoom = 224;
const panelRoom = 370;
const nodeSpacing = 300;
const firstNodeX = 240;
const canvasMargin = 40;
const slideDuration = 200;

/** The canvas's nodes and edges, and every way to change them. */
export const useEditor = () => {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [edges, setEdges] = useAtom(edgesAtom);
  const store = useStore();
  const { getViewport, setViewport } = useReactFlow();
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
    // The store, not `nodes`, so two adds before a re-render still line up.
    const viewport = getViewport();
    const position = nextNodePosition(
      store.get(nodesAtom),
      canvasHeight / viewport.zoom,
    );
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
    void setViewport(
      viewportShowing(position, viewport, canvasWidth, canvasHeight),
      { duration: prefersReducedMotion() ? 0 : slideDuration },
    );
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
};

/**
 * The viewport, moved only as far as it takes to show a node at this flow position between the
 * palette and the config panel. It doesn't move at all if the node already fits there.
 */
export const viewportShowing = (
  position: XYPosition,
  { x, y, zoom }: Viewport,
  canvasWidth: number,
  canvasHeight: number,
): Viewport => {
  return {
    x: offsetShowing(position.x, nodeWidth, x, zoom, [
      paletteRoom,
      canvasWidth - panelRoom,
    ]),
    y: offsetShowing(position.y, nodeHeight, y, zoom, [
      canvasMargin,
      canvasHeight - canvasMargin,
    ]),
    zoom,
  };
};

// The same for one axis: `offset` is the viewport's x or y, and `min` and `max` are on screen.
const offsetShowing = (
  position: number,
  size: number,
  offset: number,
  zoom: number,
  [min, max]: [number, number],
): number => {
  const latest = max - (position + size) * zoom;
  const earliest = min - position * zoom;
  // When the node doesn't fit, its start matters more than its end.
  return Math.max(earliest, Math.min(latest, offset));
};

// The reduced-motion rule in global.css can't reach this slide, because React Flow runs it in
// JavaScript.
const prefersReducedMotion = (): boolean =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

// crypto.randomUUID exists only on HTTPS and localhost. getRandomValues works on any origin,
// such as the dev server opened from a phone over the LAN.
const newNodeId = (): string => {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

// Workflows read left to right: a new node goes to the right of the last one, so it never lands
// on top of another. The first one starts halfway down the canvas.
const nextNodePosition = (
  nodes: EditorNode[],
  visibleHeight: number,
): XYPosition => {
  const [first, ...rest] = nodes;
  if (first === undefined) {
    return { x: firstNodeX, y: (visibleHeight - nodeHeight) / 2 };
  }
  const last = rest.reduce(
    (rightmost, node) =>
      node.position.x > rightmost.position.x ? node : rightmost,
    first,
  );
  return { x: last.position.x + nodeSpacing, y: last.position.y };
};
