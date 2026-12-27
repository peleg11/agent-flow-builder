import type { ChangeEvent } from "react";
import styles from "./Field.module.css";

type TextFieldProps = {
  label: string;
  value: string;
  multiline?: boolean;
  onChange: (value: string) => void;
};

export const TextField = ({
  label,
  value,
  multiline = false,
  onChange,
}: TextFieldProps) => {
  const Input = multiline ? "textarea" : "input";

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    onChange(event.target.value);
  };

  return (
    <label className={styles.field}>
      {label}
      <Input value={value} onChange={handleChange} />
    </label>
  );
};
