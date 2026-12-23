// jsdom has no ResizeObserver, and React Flow measures the canvas with one. Layout is
// Playwright's job; unit tests only need the constructor to exist.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
