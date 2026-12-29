import { ErrorMessage } from "./ErrorMessage";
import styles from "./LoadError.module.css";

type LoadErrorProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

export const LoadError = ({ message, isRetrying, onRetry }: LoadErrorProps) => {
  const label = isRetrying ? "Trying again…" : "Try again";

  return (
    <div className={styles.error}>
      <ErrorMessage message={message} />
      <button type="button" className={styles.retry} onClick={onRetry}>
        {label}
      </button>
    </div>
  );
};
