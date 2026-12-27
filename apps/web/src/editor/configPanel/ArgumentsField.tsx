import { type ChangeEvent, useId, useState } from "react";
import type { McpArguments } from "./configPanel.types";
import styles from "./Field.module.css";
import { FieldError } from "./FieldError";
import { parseArguments } from "./parseArguments";

type ArgumentsFieldProps = {
  initial: McpArguments;
  onChange: (args: McpArguments) => void;
};

/**
 * The arguments are JSON text while being typed, so the draft lives here and only a
 * valid object reaches the editor state.
 */
export const ArgumentsField = ({ initial, onChange }: ArgumentsFieldProps) => {
  const [text, setText] = useState(() => JSON.stringify(initial, null, 2));
  // Errors wait for the first blur, so a half-typed `{` isn't flagged mid-keystroke.
  const [touched, setTouched] = useState(false);
  const errorId = useId();

  const parsed = parseArguments(text);
  const error = touched && !parsed.ok ? parsed.error : undefined;
  const isInvalid = error !== undefined;
  const describedBy = isInvalid ? errorId : undefined;

  const handleBlur = () => {
    setTouched(true);
  };
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value);
    const next = parseArguments(event.target.value);
    if (next.ok) {
      onChange(next.value);
    }
  };

  return (
    <label className={styles.field}>
      Arguments (JSON)
      <textarea
        value={text}
        aria-invalid={isInvalid}
        aria-describedby={describedBy}
        onBlur={handleBlur}
        onChange={handleChange}
      />
      <FieldError id={errorId} message={error} />
    </label>
  );
};
