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
  const clearName = () => {
    setName("");
  };
  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    // Pressing Enter twice must not create two workflows.
    if (!isPending) {
      mutate(name.trimEnd(), { onSuccess: clearName });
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
