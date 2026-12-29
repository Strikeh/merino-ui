import { describe, expect, it } from "vitest";
import { parseSiblingImport } from "../src/siblings.js";

describe("parseSiblingImport (intent: a block or screen imports a component of another kind folder)", () => {
  it("reads an import within the same kind folder", () => {
    expect(parseSiblingImport("table.tsx", "../button/button")).toEqual({
      id: "button",
      rest: "button",
    });
  });

  it("reads an import that names another kind folder first", () => {
    expect(parseSiblingImport("login.tsx", "../../components/button/button")).toEqual({
      id: "button",
      rest: "button",
    });
    expect(parseSiblingImport("login.tsx", "../../blocks/sign-in/parts/form")).toEqual({
      id: "sign-in",
      rest: "parts/form",
    });
  });

  it("leaves an import inside the item, a folder that is no kind folder, or a shorter climb alone", () => {
    expect(parseSiblingImport("login.tsx", "./model")).toBeUndefined();
    expect(parseSiblingImport("login.tsx", "../../elsewhere/button/button")).toBeUndefined();
    expect(parseSiblingImport("login.tsx", "../../components")).toBeUndefined();
    expect(parseSiblingImport("login.tsx", "../../../components/button/button")).toBeUndefined();
  });
});
