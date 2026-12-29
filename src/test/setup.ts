import "@testing-library/jest-dom";
import { vi, expect } from "vitest";
import { toHaveNoViolations } from "jest-axe";
import { loadAllEnglish } from "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys

await loadAllEnglish();

// Which parts of the app are paused is read live from the database by many
// links. Tests start with nothing paused; the pause tests call vi.unmock.
vi.mock("@/hooks/usePauseStatus", () => ({
  PAUSE_STATUS_KEY: ["pause-status"],
  usePauseStatus: () => ({ data: [], isLoading: false }),
}));

// Phase 8 (THERALINK_MASTER_ROADMAP.md priority 16): no automated
// accessibility regression coverage existed anywhere in this codebase
// before this. Registered globally so any test file can call
// `expect(await axe(container)).toHaveNoViolations()`.
expect.extend(toHaveNoViolations);

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});

// Mock ResizeObserver (class, not an arrow-function mockImplementation, so `new` works)
global.ResizeObserver = class {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};

// Mock IntersectionObserver (class, not an arrow-function mockImplementation, so `new` works)
global.IntersectionObserver = class {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
} as unknown as typeof IntersectionObserver;

// Mock scrollIntoView — jsdom doesn't implement it, but Radix Select calls it
// on the active item when its content opens, so any test that opens a Select
// (e.g. ClientsTab's sort control) throws without this.
Element.prototype.scrollIntoView = vi.fn();

// Mock crypto.randomUUID
Object.defineProperty(global, "crypto", {
  value: {
    randomUUID: () => "test-uuid-" + Math.random().toString(36).substring(7),
  },
});
