import { ReactFlow, ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/style.css";
import "./Editor.css";
import { Palette } from "./Palette";
import { useEditor } from "./useEditor";

// The provider lets useEditor move the viewport from outside <ReactFlow>, for the palette.
export function Editor() {
  return (
    <ReactFlowProvider>
      <EditorLayout />
    </ReactFlowProvider>
  );
}

function EditorLayout() {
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
