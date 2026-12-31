import { Link } from "react-router";
import styles from "./workflows/WorkflowsPage.module.css";

export const NotFoundPage = () => (
  <main className={styles.page}>
    <h1 className={styles.title}>Page not found</h1>
    <p>There is nothing at this address.</p>
    <Link to="/">Go to your workflows</Link>
  </main>
);
