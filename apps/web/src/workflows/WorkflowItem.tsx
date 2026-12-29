import { Link } from "react-router";
import type { components } from "../api/generated/schema";
import { ErrorMessage } from "./ErrorMessage";
import { useDeleteWorkflow } from "./useWorkflows";
import styles from "./WorkflowItem.module.css";

type WorkflowItemProps = {
  workflow: components["schemas"]["WorkflowSummary"];
};

export const WorkflowItem = ({ workflow }: WorkflowItemProps) => {
  const { mutate, isPending, isError } = useDeleteWorkflow();
  const updatedAt = new Date(workflow.updated_at).toLocaleString();
  const error = isError
    ? "We couldn't delete this workflow. Please try again."
    : undefined;
  const deleteLabel = isPending ? "Deleting…" : "Delete";

  const handleDelete = () => {
    if (
      !isPending &&
      window.confirm(`Delete "${workflow.name}"? This can't be undone.`)
    ) {
      mutate(workflow.id);
    }
  };

  return (
    <li className={styles.item}>
      <Link to={`/workflows/${workflow.id}`} className={styles.name}>
        {workflow.name}
      </Link>
      <span className={styles.updated}>Updated {updatedAt}</span>
      <button
        type="button"
        className={styles.delete}
        aria-label={`Delete ${workflow.name}`}
        onClick={handleDelete}
      >
        {deleteLabel}
      </button>
      <ErrorMessage message={error} />
    </li>
  );
};
