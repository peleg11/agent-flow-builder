import { useId } from "react";
import type { NodeKind } from "./editor.types";
import { NodeFace } from "./NodeFace";
import { nodeKindDescriptions, nodeKindLabels } from "./nodeKinds";
import styles from "./PaletteButton.module.css";

type PaletteButtonProps = {
  kind: NodeKind;
  onAdd: (kind: NodeKind) => void;
};

export const PaletteButton = ({ kind, onAdd }: PaletteButtonProps) => {
  const descriptionId = useId();
  const label = nodeKindLabels[kind];

  const handleClick = () => {
    onAdd(kind);
  };

  return (
    <button
      type="button"
      className={styles.button}
      aria-label={`Add ${label}`}
      aria-describedby={descriptionId}
      onClick={handleClick}
    >
      <NodeFace kind={kind} />
      <span className={styles.name}>{label}</span>
      <span id={descriptionId} className={styles.description}>
        {nodeKindDescriptions[kind]}
      </span>
    </button>
  );
};
