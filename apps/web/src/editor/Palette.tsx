import type { NodeKind } from "./editor.types";
import { nodeKindLabels } from "./nodeKinds";
import styles from "./Palette.module.css";
import { PaletteButton } from "./PaletteButton";

type PaletteProps = {
  isEmpty: boolean;
  onAdd: (kind: NodeKind) => void;
};

// Object.keys types its result as string[]; the Record type guarantees they are NodeKinds.
const kinds = Object.keys(nodeKindLabels) as NodeKind[];

/**
 * Fills the empty canvas as a start screen, then moves aside once there is a node. It is one
 * component in two layouts, so keyboard focus stays on the button that added the first node.
 */
export const Palette = ({ isEmpty, onAdd }: PaletteProps) => {
  const layout = isEmpty ? styles.start : styles.dock;

  return (
    <section className={layout} aria-label="Node palette">
      <h2 className={styles.question}>What happens first?</h2>
      <div className={styles.buttons}>
        {kinds.map((kind) => (
          <PaletteButton key={kind} kind={kind} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
};
