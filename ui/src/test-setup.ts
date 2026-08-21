import '@testing-library/jest-dom'

// Mock ResizeObserver in case any component relies on it (e.g. future
// resizable-panel additions) — matches sibling viewport test setup.
;(globalThis as Record<string, unknown>)['ResizeObserver'] = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
