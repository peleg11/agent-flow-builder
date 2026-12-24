import { fireEvent, render, waitFor } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { expect, test } from "vitest";
import { edgesAtom, nodesAtom } from "./atoms";
import { Editor } from "./Editor";
import { emptyConfigs } from "./nodeKinds";

// Only a rendered Editor can catch this: it depends on Editor passing onEdgesChange to React
// Flow. The e2e test can't, because React Flow draws nothing for an edge whose node is gone.
test("deleting a node removes its edges from the editor state", async () => {
  const store = createStore();
  store.set(nodesAtom, [
    {
      id: "a",
      position: { x: 0, y: 0 },
      data: { label: "LLM call", config: emptyConfigs.llm },
      selected: true,
    },
    {
      id: "b",
      position: { x: 0, y: 100 },
      data: { label: "Transform", config: emptyConfigs.transform },
    },
  ]);
  store.set(edgesAtom, [{ id: "a-b", source: "a", target: "b" }]);
  render(
    <Provider store={store}>
      <Editor />
    </Provider>,
  );

  fireEvent.keyDown(document, { key: "Backspace", code: "Backspace" });

  // React Flow deletes asynchronously, after its onBeforeDelete hook.
  await waitFor(() => {
    expect(store.get(nodesAtom).map((node) => node.id)).toEqual(["b"]);
  });
  expect(store.get(edgesAtom)).toEqual([]);
});
