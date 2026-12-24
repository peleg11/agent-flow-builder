import { type ReactElement, useId, useState } from "react";
import type { EditorNode } from "./atoms";
import { nodeKindLabels, type NodeConfig } from "./nodeKinds";
import { parseArguments } from "./parseArguments";

type ConfigChange = (config: NodeConfig) => void;

export function ConfigPanel({
  node,
  onChange,
}: {
  node: EditorNode | undefined;
  onChange: (id: string, config: NodeConfig) => void;
}) {
  return (
    <section className="config-panel" aria-label="Node config">
      {node ? (
        <>
          <h2>{nodeKindLabels[node.data.config.type]}</h2>
          {/* The key gives each node fresh field state, such as an unfinished arguments draft. */}
          <ConfigFields
            key={node.id}
            config={node.data.config}
            onChange={(config) => {
              onChange(node.id, config);
            }}
          />
        </>
      ) : (
        <p>Select a node to edit its config.</p>
      )}
    </section>
  );
}

// The ReactElement return type makes a missing case a type error when a node type is added.
function ConfigFields({
  config,
  onChange,
}: {
  config: NodeConfig;
  onChange: ConfigChange;
}): ReactElement {
  switch (config.type) {
    case "llm":
      return (
        <>
          <TextField
            label="Model"
            value={config.model}
            onChange={(model) => {
              onChange({ ...config, model });
            }}
          />
          <TextField
            label="Prompt"
            multiline
            value={config.prompt}
            onChange={(prompt) => {
              onChange({ ...config, prompt });
            }}
          />
        </>
      );
    case "mcp":
      return (
        <>
          <TextField
            label="Server"
            value={config.server}
            onChange={(server) => {
              onChange({ ...config, server });
            }}
          />
          <TextField
            label="Tool"
            value={config.tool}
            onChange={(tool) => {
              onChange({ ...config, tool });
            }}
          />
          <ArgumentsField
            initial={config.arguments ?? {}}
            onChange={(args) => {
              onChange({ ...config, arguments: args });
            }}
          />
        </>
      );
    case "branch":
      return (
        <TextField
          label="Condition"
          value={config.condition}
          onChange={(condition) => {
            onChange({ ...config, condition });
          }}
        />
      );
    case "transform":
      return (
        <TextField
          label="Expression"
          value={config.expression}
          onChange={(expression) => {
            onChange({ ...config, expression });
          }}
        />
      );
  }
}

function TextField({
  label,
  value,
  multiline = false,
  onChange,
}: {
  label: string;
  value: string;
  multiline?: boolean;
  onChange: (value: string) => void;
}) {
  const Input = multiline ? "textarea" : "input";
  return (
    <label>
      {label}
      <Input
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </label>
  );
}

/**
 * The arguments are JSON text while being typed, so the draft lives here and only a
 * valid object reaches the editor state.
 */
function ArgumentsField({
  initial,
  onChange,
}: {
  initial: Record<string, unknown>;
  onChange: (args: Record<string, unknown>) => void;
}) {
  const [text, setText] = useState(() => JSON.stringify(initial, null, 2));
  // Errors wait for the first blur, so a half-typed `{` isn't flagged mid-keystroke.
  const [touched, setTouched] = useState(false);
  const errorId = useId();
  const parsed = parseArguments(text);
  const error = touched && !parsed.ok ? parsed.error : undefined;

  return (
    <label>
      Arguments (JSON)
      <textarea
        value={text}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        onBlur={() => {
          setTouched(true);
        }}
        onChange={(event) => {
          setText(event.target.value);
          const next = parseArguments(event.target.value);
          if (next.ok) {
            onChange(next.value);
          }
        }}
      />
      {error && (
        <span id={errorId} className="field-error">
          {error}
        </span>
      )}
    </label>
  );
}
