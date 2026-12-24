import type { ConfigFormProps, LlmConfig } from "./configPanel.types";
import { TextField } from "./TextField";

export const LlmConfigForm = ({
  config,
  onChange,
}: ConfigFormProps<LlmConfig>) => {
  const handleModelChange = (model: string) => {
    onChange({ ...config, model });
  };
  const handlePromptChange = (prompt: string) => {
    onChange({ ...config, prompt });
  };

  return (
    <>
      <TextField
        label="Model"
        value={config.model}
        onChange={handleModelChange}
      />
      <TextField
        label="Prompt"
        value={config.prompt}
        multiline
        onChange={handlePromptChange}
      />
    </>
  );
};
