import { describe, expect, it } from "vitest";

// Intent (defect): on a busy machine a file of synchronous tests ran for over a minute without a turn of
// the event loop, and the whole run failed though every test had passed. The setup file takes a turn
// before each test. These two tests belong together and run in this order.
describe("between two synchronous tests", () => {
  let turned = false;

  it("one test asks for a turn of the event loop", () => {
    setImmediate(() => (turned = true));
    expect(turned).toBe(false);
  });

  it("the turn has come before the next test starts", () => {
    expect(turned).toBe(true);
  });
});
