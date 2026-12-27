import type { EditorNode, NodeConfig } from "../editor.types";
import styles from "./ConfigPanel.module.css";
import { NodeConfigForm } from "./NodeConfigForm";

type ConfigPanelProps = {
  node: EditorNode | undefined;
  onChange: (id: string, config: NodeConfig) => void;
};

export const ConfigPanel = ({ node, onChange }: ConfigPanelProps) => {
  if (node === undefined) {
    return null;
  }

  return (
    <section className={styles.panel} aria-label="Node config">
      <NodeConfigForm key={node.id} node={node} onChange={onChange} />
    </section>
  );
};
