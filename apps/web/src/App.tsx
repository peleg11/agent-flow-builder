import styles from "./App.module.css";
import { Editor } from "./editor/Editor";

export const App = () => (
  <main className={styles.app}>
    <h1 className={styles.title}>Agent Flow Builder</h1>
    <Editor />
  </main>
);
