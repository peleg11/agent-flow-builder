import type { EditorNode, NodeConfig } from "../editor.types";
import { NodeConfigForm } from "./NodeConfigForm";
import { NoNodeSelected } from "./NoNodeSelected";

type ConfigPanelProps = {
  node: EditorNode | undefined;
  onChange: (id: string, config: NodeConfig) => void;
};

export const ConfigPanel = ({ node, onChange }: ConfigPanelProps) => {
  const content = node ? (
    <NodeConfigForm key={node.id} node={node} onChange={onChange} />
  ) : (
    <NoNodeSelected />
  );

  return (
    <section className="config-panel" aria-label="Node config">
      {content}
    </section>
  );
};
