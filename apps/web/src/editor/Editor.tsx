import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/style.css";
import "./Editor.css";
import { Palette } from "./Palette";
import { useEditor } from "./useEditor";

export function Editor() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode } =
    useEditor();

  return (
    <div className="editor">
      <Palette onAdd={addNode} />
      <div className="canvas">
        {/* React Flow follows the OS dark mode by default; the rest of the page doesn't yet. */}
        <ReactFlow
          forceColorMode="light"
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
        />
      </div>
    </div>
  );
}
