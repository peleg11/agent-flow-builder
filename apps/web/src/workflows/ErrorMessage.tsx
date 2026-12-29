import styles from "./ErrorMessage.module.css";

type ErrorMessageProps = {
  message: string | undefined;
};

export const ErrorMessage = ({ message }: ErrorMessageProps) => {
  if (message === undefined) {
    return null;
  }

  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  );
};
