import type { BranchConfig, ConfigFormProps } from "./configPanel.types";
import { TextField } from "./TextField";

export const BranchConfigForm = ({
  config,
  onChange,
}: ConfigFormProps<BranchConfig>) => {
  const handleConditionChange = (condition: string) => {
    onChange({ ...config, condition });
  };

  return (
    <TextField
      label="Condition"
      value={config.condition}
      onChange={handleConditionChange}
    />
  );
};
