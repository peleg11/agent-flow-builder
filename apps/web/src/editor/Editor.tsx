import { ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/style.css";
import "./Editor.css";
import { EditorLayout } from "./EditorLayout";

// The provider lets useEditor move the viewport from outside <ReactFlow>, for the palette.
export const Editor = () => (
  <ReactFlowProvider>
    <EditorLayout />
  </ReactFlowProvider>
);
