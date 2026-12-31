import { WorkflowItem } from "./WorkflowItem";
import styles from "./WorkflowRows.module.css";
import type { WorkflowSummary } from "./workflows.types";

type WorkflowRowsProps = {
  workflows: WorkflowSummary[];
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
