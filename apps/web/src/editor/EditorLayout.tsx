import { ReactFlow } from "@xyflow/react";
import { CableEdge } from "./CableEdge";
import { ConfigPanel } from "./configPanel/ConfigPanel";
import styles from "./EditorLayout.module.css";
import { FlowNode } from "./FlowNode";
import { Palette } from "./Palette";
import { useEditor } from "./useEditor";

// Replace React Flow's built-in defaults, so nodes need no `type` of their own: their kind stays
// in `config.type` only. Outside the component because React Flow needs stable objects.
const nodeTypes = { default: FlowNode };
const edgeTypes = { default: CableEdge };

// Large screens start zoomed in, so the first nodes don't look lost on them.
const largeScreenWidth = 1720;
const maxStartZoom = 1.45;
const defaultViewport = {
  x: 0,
  y: 0,
  zoom: Math.min(
    maxStartZoom,
    Math.max(1, window.innerWidth / largeScreenWidth),
  ),
};

export const EditorLayout = () => {
  const {
    nodes,
    edges,
    selectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    updateConfig,
  } = useEditor();
  const isEmpty = nodes.length === 0;

  return (
    <div className={styles.editor}>
      <Palette isEmpty={isEmpty} onAdd={addNode} />
      <div className={styles.canvas}>
        {/* React Flow follows the OS dark mode by default, but the design is light only (ADR-0005). */}
        <ReactFlow
          forceColorMode="light"
          defaultViewport={defaultViewport}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
        />
      </div>
      <ConfigPanel node={selectedNode} onChange={updateConfig} />
    </div>
  );
};
