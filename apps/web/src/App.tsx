import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";
import { EditorPage } from "./editor/EditorPage";
import { NotFoundPage } from "./NotFoundPage";
import { WorkflowsPage } from "./workflows/WorkflowsPage";

// By default TanStack Query waits while the browser is offline, so the page would say "Loading" with
// no way out. "always" sends the request, which fails and shows the error with its retry. It also
// turns off refetching when the connection is back, so that is turned on again.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { networkMode: "always", refetchOnReconnect: true },
    mutations: { networkMode: "always" },
  },
});

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WorkflowsPage />} />
        <Route path="/workflows/:id" element={<EditorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>
);
