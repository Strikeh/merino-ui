import { describe, expect, it } from "vitest";
import { foldStretch } from "../src/fold";

// Intent (request): a panel up to 96 px takes the base time, above that it grows evenly to 1.4 times
// at 480 px and stays there.
describe("foldStretch", () => {
  it.each([
    [40, 1],
    [96, 1],
    [288, 1.2],
    [480, 1.4],
    [2000, 1.4],
  ])("gives a panel of %i px %f times the base time", (height, times) => {
    expect(foldStretch(height)).toBe(times);
  });
});
