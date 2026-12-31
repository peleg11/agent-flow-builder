import { type SubmitEvent, useState } from "react";
import { TextField } from "../editor/configPanel/TextField";
import styles from "./CreateWorkflowForm.module.css";
import { ErrorMessage } from "./ErrorMessage";
import { useCreateWorkflow } from "./useWorkflows";

export const CreateWorkflowForm = () => {
  const [name, setName] = useState("");
  const { mutate, isPending, isError } = useCreateWorkflow();
  const error = isError
    ? "We couldn't create the workflow. Please try again."
    : undefined;
  const buttonLabel = isPending ? "Creating…" : "Create workflow";

  // `required` accepts a name of only spaces, so leading spaces never get into the field.
  const handleNameChange = (value: string) => {
    setName(value.trimStart());
  };
  // Keeps a name that was typed while the last one was being created.
  const clearSubmitted = (_: unknown, submitted: string) => {
    setName((current) => (current.trimEnd() === submitted ? "" : current));
  };
  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    // Pressing Enter twice must not create two workflows.
    if (!isPending) {
      mutate(name.trimEnd(), { onSuccess: clearSubmitted });
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField
        label="Workflow name"
        value={name}
        required
        onChange={handleNameChange}
      />
      <button type="submit" className={styles.button}>
        {buttonLabel}
      </button>
      <ErrorMessage message={error} />
    </form>
  );
};
