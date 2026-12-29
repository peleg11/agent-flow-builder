import type { components } from "../api/generated/schema";
import { WorkflowItem } from "./WorkflowItem";
import styles from "./WorkflowRows.module.css";

type WorkflowRowsProps = {
  workflows: components["schemas"]["WorkflowSummary"][];
};

export const WorkflowRows = ({ workflows }: WorkflowRowsProps) => {
  if (workflows.length === 0) {
    return <p>No workflows yet. Name your first one above.</p>;
  }

  return (
    <ul className={styles.list} aria-label="Workflows">
      {workflows.map((workflow) => (
        <WorkflowItem key={workflow.id} workflow={workflow} />
      ))}
    </ul>
  );
};
