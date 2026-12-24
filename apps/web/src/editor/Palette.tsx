import type { NodeKind } from "./editor.types";
import { nodeKindLabels } from "./nodeKinds";

// Object.entries types its keys as string; the Record type guarantees they are NodeKinds.
const kinds = Object.entries(nodeKindLabels) as [NodeKind, string][];

export function Palette({ onAdd }: { onAdd: (kind: NodeKind) => void }) {
  return (
    <section className="palette" aria-label="Node palette">
      {kinds.map(([kind, label]) => (
        <button
          key={kind}
          type="button"
          onClick={() => {
            onAdd(kind);
          }}
        >
          Add {label}
        </button>
      ))}
    </section>
  );
}
