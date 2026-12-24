import { ArgumentsField } from "./ArgumentsField";
import type {
  ConfigFormProps,
  McpArguments,
  McpConfig,
} from "./configPanel.types";
import { TextField } from "./TextField";

export const McpConfigForm = ({
  config,
  onChange,
}: ConfigFormProps<McpConfig>) => {
  const initialArguments = config.arguments ?? {};

  const handleServerChange = (server: string) => {
    onChange({ ...config, server });
  };
  const handleToolChange = (tool: string) => {
    onChange({ ...config, tool });
  };
  const handleArgumentsChange = (args: McpArguments) => {
    onChange({ ...config, arguments: args });
  };

  return (
    <>
      <TextField
        label="Server"
        value={config.server}
        onChange={handleServerChange}
      />
      <TextField label="Tool" value={config.tool} onChange={handleToolChange} />
      <ArgumentsField
        initial={initialArguments}
        onChange={handleArgumentsChange}
      />
    </>
  );
};
