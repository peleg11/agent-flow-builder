import {
  ChatTeardropTextIcon,
  FadersIcon,
  GitForkIcon,
  PlugIcon,
} from "@phosphor-icons/react";
import type { ReactElement } from "react";
import type { NodeKind } from "./editor.types";
import styles from "./NodeFace.module.css";
import kindStyles from "./nodeKinds.module.css";

type NodeFaceProps = {
  kind: NodeKind;
};

const iconProps = { size: 56, weight: "fill" } as const;

// The icon on the front of each module, so its kind shows in more than its colour.
const icons: Record<NodeKind, ReactElement> = {
  llm: <ChatTeardropTextIcon {...iconProps} />,
  mcp: <PlugIcon {...iconProps} />,
  // Turned on its side, so it splits left to right like the workflow does.
  branch: (
    <g transform="rotate(90 28 28)">
      <GitForkIcon {...iconProps} />
    </g>
  ),
  transform: <FadersIcon {...iconProps} />,
};

export const NodeFace = ({ kind }: NodeFaceProps) => (
  <svg
    className={kindStyles[kind]}
    viewBox="0 0 176 56"
    preserveAspectRatio="xMinYMid meet"
    aria-hidden="true"
  >
    {icons[kind]}
    <circle className={styles.light} cx="169" cy="8" r="6" />
  </svg>
);
