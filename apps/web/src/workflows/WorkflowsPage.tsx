import { CreateWorkflowForm } from "./CreateWorkflowForm";
import { WorkflowList } from "./WorkflowList";
import styles from "./WorkflowsPage.module.css";

export const WorkflowsPage = () => (
  <main className={styles.page}>
    <h1 className={styles.title}>Agent Flow Builder</h1>
    <CreateWorkflowForm />
    <WorkflowList />
  </main>
);
