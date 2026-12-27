# ADR-0006: The editor looks like a patch bay

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

A workflow builder made of identical rounded cards on a grey background looks like every other one, and makes the node kinds hard to tell apart. [ADR-0005](0005-styling.md) says how we write styles. This one records what the editor looks like, so later screens can match it.

## Decision

A workflow is a bench of small hardware modules joined by cables.

- Each node kind is a module with its own icon on the front: a speech bubble, a plug, a fork, faders. The icon shows the kind, so colour is never the only cue.
- A cable has the colour of the module it leaves, and a dark edge that keeps it visible on the light bench.
- Workflows run left to right, which uses a wide screen better than top to bottom.
- The canvas fills the window. The palette floats over it, and so does the config panel, which is there only while a node is selected.
- An empty canvas asks for the first node, with the palette itself as the start screen.
- A dark ring means selected. A blue ring means keyboard focus, and blue rings mean nothing else. A focused text field gets a dark edge and a lighter fill instead, because browsers show focus there after a click too.
- Light only for now. Tokens are named by role (`--color-module`), so a dark theme can redefine them.
- Fonts come from the operating system: Avenir Next on macOS, Segoe UI on Windows, `system-ui` elsewhere.

## Alternatives considered

**Other looks.** Flowchart symbols on a green grid were built first and rejected: drab, and lost on a large empty screen. A transit map and solid building blocks were mocked up next to the patch bay, which was chosen.

**A bundled web font.** The same lettering on every machine, but a font file to license, ship and load. Rejected for now.

## Consequences

- Modules are large, so a big workflow needs more panning or zooming than small nodes would.
- The palette and the config panel cover part of the canvas. On a phone they cover most of it, so editing there needs its own layout.
