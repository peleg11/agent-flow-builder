# ADR-0005: CSS Modules, design tokens and no component library

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The first editor screens were styled with two global CSS files and hardcoded values. Every later screen will copy whatever approach is there, so we need one before the workflow list (#37) adds more. This is also a teaching project: the approach should teach CSS itself, and add as little as possible on top of it.

## Decision

**CSS Modules.** Each component has its own `*.module.css`, and Vite scopes its class names. Components that must look the same may share one file. The only global styles are in `apps/web/src/styles/`: the tokens, a small reset and the focus ring.

**Design tokens.** Colours, spacing, type, radii, shadows and shared sizes are CSS custom properties in `tokens.css`. Component CSS uses them instead of hardcoded colours or pixels. React Flow is themed through its own `--xy-*` variables, set from our tokens.

**No component library.** Every button, input and panel is written here. React Flow is the exception, as the canvas engine.

## Alternatives considered

**Tailwind.** You learn its class vocabulary rather than CSS, and it adds a dependency and a Vite plugin. Rejected.

**Plain global CSS.** Every class name shares one namespace, so components can clash without a naming convention like BEM. Rejected.

**CSS-in-JS.** A runtime cost and a dependency, for nothing CSS Modules doesn't already give. Rejected.

**A component library.** Faster to start, but the components are part of what this project is meant to teach. Rejected.

## Consequences

- A component's styles are found next to it and deleted with it.
- TypeScript doesn't check class names: a typo in `styles.pannel` is `undefined`, not an error.
- Nothing enforces the tokens. Review has to catch a hardcoded value.
- Accessible inputs, menus and dialogs are ours to get right.
- Some sizes are in both `tokens.css` and TypeScript (`useEditor.ts`, `cablePath.ts`), which can't read them from CSS simply. A change must touch both.
