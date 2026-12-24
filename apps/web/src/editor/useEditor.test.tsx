import { NodeChangeset, ReactFlowProvider } from "@xyflow/react";
import { act, renderHook } from "@testing-library/react";
import { Provider } from "jotai";
import { expect, onTestFinished, test, vi } from "vitest";
import { isInView, useEditor } from "./useEditor";

// A fresh Jotai Provider per test, so no test sees another's nodes. useEditor also moves
// React Flow's viewport, which needs its provider.
function renderEditor() {
  return renderHook(() => useEditor(), {
    wrapper: ({ children }) => (
      <Provider>
        <ReactFlowProvider>{children}</ReactFlowProvider>
      </Provider>
    ),
  }).result;
}

test("adds a node of the chosen kind, labelled for the canvas, with an empty config", () => {
  const editor = renderEditor();

  act(() => {
    editor.current.addNode("llm");
  });

  expect(editor.current.nodes).toHaveLength(1);
  expect(editor.current.nodes[0]?.data).toEqual({
    label: "LLM call",
    config: { type: "llm", model: "", prompt: "" },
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

test("updates only the given node's config", () => {
  const editor = renderEditor();
  act(() => {
    editor.current.addNode("llm");
    editor.current.addNode("llm");
  });
  const edited = editor.current.nodes[0]?.id;

  act(() => {
    editor.current.updateConfig(edited ?? "", {
      type: "llm",
      model: "claude-opus-5-5",
      prompt: "",
    });
  });

  const configs = editor.current.nodes.map((node) => node.data.config);
  expect(configs).toEqual([
    { type: "llm", model: "claude-opus-5-5", prompt: "" },
    { type: "llm", model: "", prompt: "" },
  ]);
});

test("has a selected node only while exactly one node is selected", () => {
  const editor = renderEditor();
  act(() => {
    editor.current.addNode("llm");
    editor.current.addNode("branch");
  });
  const [first, second] = editor.current.nodes.map((node) => node.id);
  const select = (id: string | undefined) => {
    act(() => {
      editor.current.onNodesChange(
        new NodeChangeset([{ type: "select", id: id ?? "", selected: true }]),
      );
    });
  };

  expect(editor.current.selectedNode).toBeUndefined();
  select(first);
  expect(editor.current.selectedNode?.id).toBe(first);
  select(second);
  expect(editor.current.selectedNode).toBeUndefined();
});

test("adds a node where crypto.randomUUID is missing, as on a plain-HTTP LAN address", () => {
  const getRandomValues = crypto.getRandomValues.bind(crypto);
  vi.stubGlobal("crypto", { getRandomValues });
  onTestFinished(() => {
    vi.unstubAllGlobals();
  });
  const editor = renderEditor();

  act(() => {
    editor.current.addNode("llm");
  });

  expect(editor.current.nodes).toHaveLength(1);
});

test("a node is in view only if it fits inside the visible canvas", () => {
  const canvas = [800, 600] as const;
  const unpanned = { x: 0, y: 0, zoom: 1 };

  expect(isInView({ x: 40, y: 40 }, unpanned, ...canvas)).toBe(true);
  expect(isInView({ x: 40, y: 580 }, unpanned, ...canvas)).toBe(false);
  // Panned 500px up: the canvas now shows flow y 500 to 1100.
  expect(
    isInView({ x: 40, y: 580 }, { x: 0, y: -500, zoom: 1 }, ...canvas),
  ).toBe(true);
  expect(
    isInView({ x: 40, y: 40 }, { x: 0, y: -500, zoom: 1 }, ...canvas),
  ).toBe(false);
  // Zoomed out to half: the same canvas shows twice as much of the flow.
  expect(
    isInView({ x: 40, y: 1100 }, { x: 0, y: 0, zoom: 0.5 }, ...canvas),
  ).toBe(true);
});
