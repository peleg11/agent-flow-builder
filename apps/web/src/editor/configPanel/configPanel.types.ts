import type { ComponentType } from "react";
import type { components } from "../../api/generated/schema";
import type { NodeConfig } from "../editor.types";

export type LlmConfig = components["schemas"]["LlmConfig"];
export type McpConfig = components["schemas"]["McpConfig"];
export type BranchConfig = components["schemas"]["BranchConfig"];
export type TransformConfig = components["schemas"]["TransformConfig"];

export type McpArguments = NonNullable<McpConfig["arguments"]>;

export type ParsedArguments =
  { ok: true; value: McpArguments } | { ok: false; error: string };

export type ConfigFormProps<C extends NodeConfig> = {
  config: C;
  onChange: (config: C) => void;
};

// One form per node type, each typed by its own config, so a fifth node type is a type error.
export type ConfigForms = {
  [C in NodeConfig as C["type"]]: ComponentType<ConfigFormProps<C>>;
};
