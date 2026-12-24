import type { ConfigFormProps, TransformConfig } from "./configPanel.types";
import { TextField } from "./TextField";

export const TransformConfigForm = ({
  config,
  onChange,
}: ConfigFormProps<TransformConfig>) => {
  const handleExpressionChange = (expression: string) => {
    onChange({ ...config, expression });
  };

  return (
    <TextField
      label="Expression"
      value={config.expression}
      onChange={handleExpressionChange}
    />
  );
};
