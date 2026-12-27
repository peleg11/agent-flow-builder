import styles from "./FieldError.module.css";

type FieldErrorProps = {
  id: string;
  message: string | undefined;
};

export const FieldError = ({ id, message }: FieldErrorProps) => {
  if (message === undefined) {
    return null;
  }

  return (
    <span id={id} className={styles.error}>
      {message}
    </span>
  );
};
