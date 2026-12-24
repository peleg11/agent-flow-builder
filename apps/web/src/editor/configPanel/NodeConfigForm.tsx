import type { ComponentType } from "react";
import type { EditorNode, NodeConfig } from "../editor.types";
import { nodeKindLabels } from "../nodeKinds";
import { BranchConfigForm } from "./BranchConfigForm";
import type { ConfigFormProps, ConfigForms } from "./configPanel.types";
import { LlmConfigForm } from "./LlmConfigForm";
import { McpConfigForm } from "./McpConfigForm";
import { TransformConfigForm } from "./TransformConfigForm";

type NodeConfigFormProps = {
  node: EditorNode;
  onChange: (id: string, config: NodeConfig) => void;
};

const configForms: ConfigForms = {
  llm: LlmConfigForm,
  mcp: McpConfigForm,
  branch: BranchConfigForm,
  transform: TransformConfigForm,
};

export const NodeConfigForm = ({ node, onChange }: NodeConfigFormProps) => {
  const { config } = node.data;
  const title = nodeKindLabels[config.type];
  // TypeScript can't tie the form looked up by `config.type` to that same config, so the
  // lookup is widened here. ConfigForms already checks each form matches its own kind.
  const Form = configForms[config.type] as ComponentType<
    ConfigFormProps<NodeConfig>
  >;

  const handleChange = (next: NodeConfig) => {
    onChange(node.id, next);
  };

  return (
    <>
      <h2>{title}</h2>
      <Form config={config} onChange={handleChange} />
    </>
  );
};
