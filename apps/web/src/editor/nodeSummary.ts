import { type NodeConfig, NodeKind } from "./editor.types";

/** The one line of a node's config that tells it apart from others of its kind. */
export const nodeSummary = (config: NodeConfig): string => {
  switch (config.type) {
    case NodeKind.Llm:
      return config.model || "No model yet";
    case NodeKind.Mcp:
      return config.tool
        ? [config.server, config.tool].filter(Boolean).join(".")
        : "No tool yet";
    case NodeKind.Branch:
      return config.condition || "No condition yet";
    case NodeKind.Transform:
      return config.expression || "No expression yet";
  }
};
