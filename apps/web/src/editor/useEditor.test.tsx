import { NodeChangeset, ReactFlowProvider } from "@xyflow/react";
import { act, renderHook } from "@testing-library/react";
import { Provider } from "jotai";
import { beforeEach, expect, onTestFinished, test, vi } from "vitest";
import { NodeKind } from "./editor.types";
import { useEditor, viewportShowing } from "./useEditor";

// jsdom has no matchMedia, which useEditor asks about reduced motion.
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});

// A fresh Jotai Provider per test, so no test sees another's nodes. useEditor also moves
// React Flow's viewport, which needs its provider.
const renderEditor = () => {
  return renderHook(() => useEditor(), {
    wrapper: ({ children }) => (
      <Provider>
        <ReactFlowProvider>{children}</ReactFlowProvider>
      </Provider>
    ),
  }).result;
};

test("adds a node of the chosen kind, labelled for the canvas, with an empty config", () => {
  const editor = renderEditor();

  act(() => {
    editor.current.addNode(NodeKind.Llm);
  });

  expect(editor.current.nodes).toHaveLength(1);
  expect(editor.current.nodes[0]?.data).toEqual({
    label: "LLM call",
    config: { type: NodeKind.Llm, model: "", prompt: "" },
  });
});

test("places each new node to the right of the last one", () => {
  const editor = renderEditor();

  act(() => {
    editor.current.addNode(NodeKind.Llm);
    editor.current.addNode(NodeKind.Branch);
  });

  const [first, second] = editor.current.nodes;
  expect(first?.id).not.toBe(second?.id);
  expect(second?.position.x).toBeGreaterThan(first?.position.x ?? Infinity);
  expect(second?.position.y).toBe(first?.position.y);
});

test("connects two nodes with an edge", () => {
  const editor = renderEditor();
  act(() => {
    editor.current.addNode(NodeKind.Llm);
    editor.current.addNode(NodeKind.Transform);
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
    editor.current.addNode(NodeKind.Mcp);
    editor.current.addNode(NodeKind.Branch);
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
    editor.current.addNode(NodeKind.Llm);
    editor.current.addNode(NodeKind.Llm);
  });
  const edited = editor.current.nodes[0]?.id;

  act(() => {
    editor.current.updateConfig(edited ?? "", {
      type: NodeKind.Llm,
      model: "claude-opus-5-5",
      prompt: "",
    });
  });

  const configs = editor.current.nodes.map((node) => node.data.config);
  expect(configs).toEqual([
    { type: NodeKind.Llm, model: "claude-opus-5-5", prompt: "" },
    { type: NodeKind.Llm, model: "", prompt: "" },
  ]);
});

test("has a selected node only while exactly one node is selected", () => {
  const editor = renderEditor();
  act(() => {
    editor.current.addNode(NodeKind.Llm);
    editor.current.addNode(NodeKind.Branch);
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
    editor.current.addNode(NodeKind.Llm);
  });

  expect(editor.current.nodes).toHaveLength(1);
});

test("the canvas moves only as far as a new node needs", () => {
  const canvas = [1200, 600] as const;
  const viewport = { x: 0, y: 0, zoom: 1 };

  expect(viewportShowing({ x: 300, y: 100 }, viewport, ...canvas)).toEqual(
    viewport,
  );
  // The config panel starts at 830, so a node that ends at 914 moves 84 to the left.
  expect(viewportShowing({ x: 700, y: 100 }, viewport, ...canvas)).toEqual({
    x: -84,
    y: 0,
    zoom: 1,
  });
  // The palette ends at 224.
  expect(viewportShowing({ x: 200, y: 100 }, viewport, ...canvas).x).toBe(24);
  // Zoomed out to half, the same node far to the right already fits.
  const zoomedOut = { x: 0, y: 0, zoom: 0.5 };
  expect(viewportShowing({ x: 1000, y: 100 }, zoomedOut, ...canvas)).toEqual(
    zoomedOut,
  );
});
