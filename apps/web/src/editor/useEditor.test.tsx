import { NodeChangeset } from "@xyflow/react";
import { act, renderHook } from "@testing-library/react";
import { Provider } from "jotai";
import { expect, test } from "vitest";
import { useEditor } from "./useEditor";

// A fresh Jotai Provider per test, so no test sees another's nodes.
function renderEditor() {
  return renderHook(() => useEditor(), { wrapper: Provider }).result;
}

test("adds a node of the chosen kind, labelled for the canvas", () => {
  const editor = renderEditor();

  act(() => {
    editor.current.addNode("llm");
  });

  expect(editor.current.nodes).toHaveLength(1);
  expect(editor.current.nodes[0]?.data).toEqual({
    kind: "llm",
    label: "LLM call",
  });
});

test("places each new node below the lowest one", () => {
  const editor = renderEditor();

  act(() => {
    editor.current.addNode("llm");
    editor.current.addNode("branch");
  });

  const [first, second] = editor.current.nodes;
  expect(first?.id).not.toBe(second?.id);
  expect(second?.position.y).toBeGreaterThan(first?.position.y ?? Infinity);
});

test("connects two nodes with an edge", () => {
  const editor = renderEditor();
  act(() => {
    editor.current.addNode("llm");
    editor.current.addNode("transform");
  });
  const [source, target] = editor.current.nodes.map((node) => node.id);

  act(() => {
    editor.current.onConnect({
      source: source ?? "",
      target: target ?? "",
      sourceHandle: null,
      targetHandle: null,
    });
  });

  expect(editor.current.edges).toMatchObject([{ source, target }]);
});

test("removes a node when React Flow reports its deletion", () => {
  const editor = renderEditor();
  act(() => {
    editor.current.addNode("mcp");
    editor.current.addNode("branch");
  });
  const [deleted, kept] = editor.current.nodes.map((node) => node.id);

  act(() => {
    editor.current.onNodesChange(
      new NodeChangeset([{ type: "remove", id: deleted ?? "" }]),
    );
  });

  expect(editor.current.nodes.map((node) => node.id)).toEqual([kept]);
});
