import { describe, expect, it } from "vitest";
import { lineDirection } from "../src";

// Intent: an English line keeps its own order on a right-to-left page, and a line a caller wrote for that
// page is left to it. Hebrew and Arabic are written as escapes so an editor cannot turn a line round.
describe("lineDirection", () => {
  it.each(["2 of 4 done", "You are all set.", "4.8 GB", "12 caract\u00e8res ou plus"])(
    "states that %j runs from left to right",
    (text) => expect(lineDirection(text)).toBe("ltr"),
  );

  it.each([
    ["Hebrew", "12 \u05ea\u05d5\u05d5\u05d9\u05dd"],
    ["Hebrew that opens with a unit", "7.2 GB \u05de\u05ea\u05d5\u05da 10 GB"],
    ["Arabic that opens with a name", "Merino \u062c\u0627\u0647\u0632."],
    ["Arabic presentation forms", "\ufefb 2"],
    ["Adlam", "\u{1e900}\u{1e901} 2"],
  ])("leaves %s to the page", (_, text) => expect(lineDirection(text)).toBeUndefined());

  it.each([
    ["digits alone", "9 / 10"],
    ["a number", 4.8],
    ["nothing", undefined],
  ])("leaves %s to the page", (_, text) => expect(lineDirection(text)).toBeUndefined());
});
