import { Handle, type NodeProps, Position } from "@xyflow/react";
import type { EditorNode } from "./editor.types";
import styles from "./FlowNode.module.css";
import { NodeFace } from "./NodeFace";
import { nodeSummary } from "./nodeSummary";

export const FlowNode = ({ data }: NodeProps<EditorNode>) => (
  <div className={styles.node}>
    <Handle type="target" position={Position.Left} />
    <NodeFace kind={data.config.type} />
    <span className={styles.name}>{data.label}</span>
    <span className={styles.summary}>{nodeSummary(data.config)}</span>
    <Handle type="source" position={Position.Right} />
  </div>
);
