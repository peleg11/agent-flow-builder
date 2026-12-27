# ADR-0005: CSS Modules, design tokens and no component library

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The first editor screens were styled with two global CSS files and hardcoded values. Every later screen will copy whatever approach is there, so we need one before the workflow list (#37) adds more. This is also a teaching project: the approach should teach CSS itself, and add as little as possible on top of it.

The app needs a look of its own too. A workflow builder made of identical rounded cards on a grey background looks like every other one, and makes the node kinds hard to tell apart.

## Decision

**CSS Modules.** Each component has its own `*.module.css`, and Vite scopes its class names. Components that must look the same may share one file. The only global styles are in `apps/web/src/styles/`: the tokens, a small reset and the focus ring.

**Design tokens.** Colours, spacing, type, radii, shadows and shared sizes are CSS custom properties in `tokens.css`. Component CSS uses them instead of hardcoded colours or pixels. React Flow is themed through its own `--xy-*` variables, set from our tokens.

**No component library.** Every button, input and panel is written here. React Flow is the exception, as the canvas engine.

**Icons from Phosphor.** `@phosphor-icons/react` (MIT), always in its solid `fill` weight, which suits the heavy type and the dark jacks.

**The look: a patch bay.** A workflow is a bench of small hardware modules joined by cables.

- Each node kind is a module with its own icon on the front: a speech bubble, a plug, a fork, faders. The icon shows the kind, so colour is never the only cue.
- A cable has the colour of the module it leaves, and a dark edge that keeps it visible on the light bench.
- Workflows run left to right, which uses a wide screen better than top to bottom.
- The canvas fills the window. The palette floats over it, and so does the config panel, which is there only while a node is selected.
- An empty canvas asks for the first node, with the palette itself as the start screen.
- A dark ring means selected. A blue ring means keyboard focus, and blue rings mean nothing else. A focused text field gets a dark edge and a lighter fill instead, because browsers show focus there after a click too.
- Light only for now. Tokens are named by role (`--color-module`), so a dark theme can redefine them.
- Fonts come from the operating system: Avenir Next on macOS, Segoe UI on Windows, `system-ui` elsewhere.

## Alternatives considered

**Tailwind.** You learn its class vocabulary rather than CSS, and it adds a dependency and a Vite plugin. Rejected.

**Plain global CSS.** Every class name shares one namespace, so components can clash without a naming convention like BEM. Rejected.

**CSS-in-JS.** A runtime cost and a dependency, for nothing CSS Modules doesn't already give. Rejected.

**A component library.** Faster to start, but the components are part of what this project is meant to teach. Rejected.

**Other looks.** Flowchart symbols on a green grid were built first and rejected: drab, and lost on a large empty screen. A transit map and solid building blocks were mocked up next to the patch bay, which was chosen.

**Drawing the icons ourselves.** The first version had a hand-drawn control per kind: a speaker grille, a socket, a switch, a dial. More unusual, but harder to read, and every new icon would have to be drawn. Rejected.

**Lucide or Tabler icons.** Tried on the real modules next to Phosphor. Both are clear, but their thin outlines look weak beside the type and the jacks. Rejected.

**A bundled web font.** The same lettering on every machine, but a font file to license, ship and load. Rejected for now.

## Consequences

- A component's styles are found next to it and deleted with it.
- One new dependency, for icons. Its last release was in May 2025, so it may be unmaintained. Only `NodeFace.tsx` imports it, so replacing it is cheap today.
- TypeScript doesn't check class names: a typo in `styles.pannel` is `undefined`, not an error.
- Nothing enforces the tokens. Review has to catch a hardcoded value.
- Accessible inputs, menus and dialogs are ours to get right.
- Modules are large, so a big workflow needs more panning or zooming than small nodes would.
- The palette and the config panel cover part of the canvas. On a phone they cover most of it, so editing there needs its own layout.
- Some sizes are in both `tokens.css` and TypeScript (`useEditor.ts`, `cablePath.ts`), which can't read them from CSS simply. A change must touch both.
