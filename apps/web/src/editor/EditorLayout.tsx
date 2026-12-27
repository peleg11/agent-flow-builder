import { ReactFlow } from "@xyflow/react";
import { CableEdge } from "./CableEdge";
import { ConfigPanel } from "./configPanel/ConfigPanel";
import styles from "./EditorLayout.module.css";
import { FlowNode } from "./FlowNode";
import { Palette } from "./Palette";
import { defaultViewport, useEditor } from "./useEditor";

// Replace React Flow's built-in defaults, so nodes need no `type` of their own: their kind stays
// in `config.type` only. Outside the component because React Flow needs stable objects.
const nodeTypes = { default: FlowNode };
const edgeTypes = { default: CableEdge };

export const EditorLayout = () => {
  const {
    nodes,
    edges,
    selectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onFocus,
    addNode,
    updateConfig,
  } = useEditor();
  const isEmpty = nodes.length === 0;

  return (
    <div className={styles.editor}>
      <Palette isEmpty={isEmpty} onAdd={addNode} />
      <div className={styles.canvas}>
        {/* React Flow follows the OS dark mode by default, but the design is light only (ADR-0006). */}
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
          onFocus={onFocus}
          // React Flow's own version waits until a node is fully off screen, and doesn't know that
          // the palette and the panel cover part of the canvas.
          autoPanOnNodeFocus={false}
        />
      </div>
      <ConfigPanel node={selectedNode} onChange={updateConfig} />
    </div>
  );
};
