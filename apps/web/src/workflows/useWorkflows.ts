import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

const workflowsKey = ["workflows"];

// openapi-fetch returns a failed response instead of throwing, but TanStack Query only sees a
// failure that throws. The hooks check `response.ok`, not `error`, because `error` is an empty
// string when the body is empty, as it is from the dev proxy while the API is down.
const requireOk = (response: Response) => {
  if (!response.ok) {
    throw new Error(`The API answered ${String(response.status)}`);
  }
};

export const useWorkflows = () =>
  useQuery({
    queryKey: workflowsKey,
    queryFn: async () => {
      const { data, response } = await api.GET("/workflows");
      requireOk(response);
      return data;
    },
  });

export const useCreateWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      const { response } = await api.POST("/workflows", {
        body: { name, graph: { nodes: [], edges: [] } },
      });
      requireOk(response);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workflowsKey }),
  });
};

export const useDeleteWorkflow = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { response } = await api.DELETE("/workflows/{workflow_id}", {
        params: { path: { workflow_id: id } },
      });
      requireOk(response);
    },
    // After a failure too: a 404 means it was already deleted, so the list on screen is stale.
    onSettled: () => queryClient.invalidateQueries({ queryKey: workflowsKey }),
  });
};
