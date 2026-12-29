import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "./contract/harness";

// Vite's import.meta.glob, declared here because the registry package does not depend on vite's client types.
declare global {
  interface ImportMeta {
    glob<T>(pattern: string, options: { eager: true; import: "default" }): Record<string, T>;
    glob<T>(pattern: string): Record<string, () => Promise<T>>;
  }
}

// Intent (task goal): every example a manifest lists is a working demo file: it exports Example,
// renders without a console error and leaves axe with no violation.
const manifests = import.meta.glob<{ id: string; examples: { title: string; demo: string }[] }>(
  "./{components,blocks,screens,motion}/*/manifest.json",
  { eager: true, import: "default" },
);
const demos = import.meta.glob<{ Example?: ComponentType }>(
  "./{components,blocks,screens,motion}/*/*.example.tsx",
);

const listed = Object.entries(manifests).flatMap(([file, manifest]) =>
  manifest.examples.map((example) => ({
    id: manifest.id,
    title: example.title,
    path: `${file.replace(/manifest\.json$/, "")}${example.demo}`,
  })),
);

describe("every listed example renders", () => {
  // axe asks jsdom for a canvas context, which jsdom reports as a console error and answers with null.
  HTMLCanvasElement.prototype.getContext = () => null;

  it("lists examples for the registry and every demo file is listed", () => {
    expect(listed.length).toBeGreaterThan(0);
    expect(Object.keys(demos).sort()).toEqual(listed.map((e) => e.path).sort());
  });

  for (const example of listed) {
    it(`${example.id}: ${example.title}`, async () => {
      const load = demos[example.path];
      expect(load, example.path).toBeDefined();
      const { Example } = await load!();
      if (!Example) throw new Error(`${example.path} does not export Example`);
      const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const { container } = render(<Example />);
      expect(container.innerHTML.length).toBeGreaterThan(0);
      expect(await axeViolations(container)).toEqual([]);
      expect(errors.mock.calls).toEqual([]);
      errors.mockRestore();
    });
  }
});
