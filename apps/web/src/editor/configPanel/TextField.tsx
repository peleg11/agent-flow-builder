import type { ChangeEvent } from "react";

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
    <label>
      {label}
      <Input value={value} onChange={handleChange} />
    </label>
  );
};
