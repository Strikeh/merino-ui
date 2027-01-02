import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

// Testing Library only auto-cleans when Vitest globals are on; they are off here.
afterEach(cleanup);

// Vitest's worker reports to the runner with a 60-second limit, and the answer is only read when the event
// loop turns. A file of synchronous tests goes past that on a busy machine and fails with "Timeout calling
// onTaskUpdate" though every test passed, so each test starts after a turn. The function is kept from
// before any test, as fake timers replace the global one and would never let it run.
const turn = globalThis.setImmediate;
beforeEach(() => new Promise<void>((resolve) => void turn(resolve)));

// jsdom refuses a whole stylesheet over an empty custom property such as "--a: ;", which browsers accept
// and CodeMirror's own styles hold. Only those are taken out, so any other unreadable style still says so.
if (typeof HTMLStyleElement !== "undefined") {
  Object.defineProperty(HTMLStyleElement.prototype, "textContent", {
    configurable: true,
    get(this: HTMLStyleElement) {
      return Reflect.get(Node.prototype, "textContent", this) as string;
    },
    set(this: HTMLStyleElement, value: string) {
      Reflect.set(Node.prototype, "textContent", value.replace(/--[\w-]+:\s*;/g, ""), this);
    },
  });
}
