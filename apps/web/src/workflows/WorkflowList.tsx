import { LoadError } from "./LoadError";
import { useWorkflows } from "./useWorkflows";
import { WorkflowRows } from "./WorkflowRows";

export const WorkflowList = () => {
  const {
    data: workflows,
    isError,
    errorUpdateCount,
    isFetching,
    refetch,
  } = useWorkflows();

  const handleRetry = () => {
    void refetch();
  };

  if (workflows !== undefined) {
    const refreshError = isError ? (
      <LoadError
        message="We couldn't refresh your workflows, so this list may be out of date."
        isRetrying={isFetching}
        onRetry={handleRetry}
      />
    ) : null;

    // One place for the rows, with or without the error. In two, React would replace every row when
    // the error appears, and a row would lose its own "couldn't delete" message.
    return (
      <>
        {refreshError}
        <WorkflowRows workflows={workflows} />
      </>
    );
  }
  // Not `isError`, which turns false during a retry: the button would disappear while it has the
  // keyboard focus.
  if (errorUpdateCount > 0) {
    return (
      <LoadError
        message="We couldn't load your workflows."
        isRetrying={isFetching}
        onRetry={handleRetry}
      />
    );
  }
  return <p role="status">Loading workflows…</p>;
};
