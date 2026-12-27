import { BaseEdge, type EdgeProps, useNodesData } from "@xyflow/react";
import styles from "./CableEdge.module.css";
import { cablePath } from "./cablePath";
import type { EditorNode } from "./editor.types";
import kindStyles from "./nodeKinds.module.css";

export const CableEdge = ({
  source,
  sourceX,
  sourceY,
  targetX,
  targetY,
}: EdgeProps) => {
  const sourceNode = useNodesData<EditorNode>(source);
  const kindClass = sourceNode
    ? kindStyles[sourceNode.data.config.type]
    : undefined;
  const path = cablePath(
    { x: sourceX, y: sourceY },
    { x: targetX, y: targetY },
  );

  return (
    <g className={kindClass}>
      <path className={styles.shadow} d={path} />
      <path className={styles.casing} d={path} />
      <BaseEdge className={styles.cable} path={path} />
    </g>
  );
};
