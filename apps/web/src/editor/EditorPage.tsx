import { Provider } from "jotai";
import { Link, useParams } from "react-router";
import { Editor } from "./Editor";
import styles from "./EditorPage.module.css";

export const EditorPage = () => {
  const { id } = useParams();

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>
        <Link to="/">Agent Flow Builder</Link>
      </h1>
      {/* A store per workflow. In Jotai's shared default store, the nodes of the last opened
          workflow would show up in the next one. */}
      <Provider key={id}>
        <Editor />
      </Provider>
    </main>
  );
};
