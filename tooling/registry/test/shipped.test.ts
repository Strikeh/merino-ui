import { describe, expect, it } from "vitest";
import { buildRegistry } from "../src/build.js";
import { checkShipped } from "../src/shipped.js";
import { coreItem, item, proContent } from "./helpers.js";

const free = [coreItem(), item()];
const pro = item(
  { id: "mesh-hero", tier: "pro", kind: "block", files: [{ path: "mesh-hero.tsx" }] },
  proContent,
);
const BASE = "https://registry.test";

/** What the private repository ships: free output plus the Pro metadata in catalog.json and llms.txt. */
const shippedFrom = (items = [...free, pro], version = "1.2.0") =>
  buildRegistry(items, { baseUrl: BASE, version }).public;

describe("shipped registry check (intent: people and agents install what the sources produce)", () => {
  it("accepts the shipped output with Pro sources present and, by shape, without them", () => {
    expect(checkShipped([...free, pro], shippedFrom(), { version: "1.2.0" })).toEqual([]);
    expect(checkShipped(free, shippedFrom(), { version: "1.2.0" })).toEqual([]);
  });

  it("fails on an edited item, a missing file, an extra file and a version drift", () => {
    const edited = shippedFrom();
    edited.set("r/status-dot.json", "{}\n");
    edited.delete("llms-small.txt");
    edited.set("r/ghost.json", "{}\n");
    const problems = checkShipped(free, edited, { version: "1.3.0" }).join("\n");
    expect(problems).toContain("r/status-dot.json: differs from its source");
    expect(problems).toContain("llms-small.txt: missing from the shipped registry");
    expect(problems).toContain("r/ghost.json: shipped file has no source item");
    expect(problems).toContain("version.json says 1.2.0 but the release is 1.3.0");
  });

  it("fails on a Pro catalog entry that carries an install address, and on a tampered llms.txt", () => {
    const shipped = shippedFrom();
    const catalog = JSON.parse(shipped.get("catalog.json") ?? "") as {
      items: { id: string; install: unknown }[];
    };
    catalog.items.find((entry) => entry.id === "mesh-hero")!.install = "npx shadcn add x";
    shipped.set("catalog.json", `${JSON.stringify(catalog, null, 2)}\n`);
    expect(checkShipped(free, shipped, { version: "1.2.0" }).join("\n")).toContain(
      "Pro entry mesh-hero carries an install, docs or source address",
    );
    const tampered = shippedFrom();
    tampered.set(
      "llms.txt",
      (tampered.get("llms.txt") ?? "").replace("## Optional", "## Hidden\n\n## Optional"),
    );
    expect(checkShipped(free, tampered, { version: "1.2.0" }).join("\n")).toContain(
      "llms.txt: differs from its free sources",
    );
  });

  it("fails on a Pro entry with a wrong field type or an address in its text, and a Pro section that drifts from the catalog", () => {
    const typed = shippedFrom();
    const catalog = JSON.parse(typed.get("catalog.json") ?? "") as {
      items: { id: string; tags: unknown; description: string }[];
    };
    const entry = catalog.items.find((e) => e.id === "mesh-hero")!;
    entry.tags = "hero";
    typed.set("catalog.json", `${JSON.stringify(catalog, null, 2)}\n`);
    expect(checkShipped(free, typed, { version: "1.2.0" }).join("\n")).toContain(
      "entry mesh-hero is not valid Pro metadata",
    );

    entry.tags = [];
    entry.description = "Get it at https://example.test/pro";
    const addressed = shippedFrom();
    addressed.set("catalog.json", `${JSON.stringify(catalog, null, 2)}\n`);
    expect(checkShipped(free, addressed, { version: "1.2.0" }).join("\n")).toContain(
      "mesh-hero names an address in its text",
    );

    const drifted = shippedFrom();
    drifted.set(
      "llms.txt",
      (drifted.get("llms.txt") ?? "").replace(/^- Status dot:.*$/m, "- Something else: entirely"),
    );
    expect(checkShipped(free, drifted, { version: "1.2.0" }).join("\n")).toContain(
      "llms.txt: differs from its free sources and the catalog's Pro entries",
    );
  });

  it("holds a Pro entry's id, kind, category and tags to the manifest schema's own rules", () => {
    const bad: Record<string, unknown>[] = [
      { id: "Mesh Hero" },
      { kind: "widget" },
      { category: "Not Kebab" },
      { tags: ["Bad Tag"] },
      { title: "" },
    ];
    for (const change of bad) {
      const shipped = shippedFrom();
      const catalog = JSON.parse(shipped.get("catalog.json") ?? "") as {
        items: Record<string, unknown>[];
      };
      Object.assign(
        catalog.items.find((e) => e["id"] === "mesh-hero")!,
        change,
      );
      shipped.set("catalog.json", `${JSON.stringify(catalog, null, 2)}\n`);
      expect(
        checkShipped(free, shipped, { version: "1.2.0" }).join("\n"),
        JSON.stringify(change),
      ).toContain("is not valid Pro metadata");
    }
  });

  it("fails when the registry is consistent but built for another address than the release's", () => {
    expect(
      checkShipped(free, shippedFrom(), { version: "1.2.0", baseUrl: "https://other.test" }),
    ).toContain("catalog.json: baseUrl is not the registry URL chosen for this release");
  });

  it("fails on a duplicated Pro entry, an extra catalog field and a stray line in llms.txt", () => {
    const dup = shippedFrom();
    const catalog = JSON.parse(dup.get("catalog.json") ?? "") as {
      items: { id: string }[];
      extra?: string;
    };
    catalog.items.push({ ...catalog.items.find((e) => e.id === "mesh-hero")! });
    catalog.extra = "x";
    (catalog as { name?: string }).name = "someone-else";
    dup.set("catalog.json", `${JSON.stringify(catalog, null, 2)}\n`);
    const problems = checkShipped(free, dup, { version: "1.2.0" }).join("\n");
    expect(problems).toContain("id mesh-hero is listed more than once");
    expect(problems).toContain("carries fields the build does not write");
    expect(problems).toContain("name or envelope is not what the build writes");

    const stray = shippedFrom();
    stray.set(
      "llms.txt",
      (stray.get("llms.txt") ?? "").replace("## Optional", "text after the list\n\n## Optional"),
    );
    expect(checkShipped(free, stray, { version: "1.2.0" }).join("\n")).toContain(
      "llms.txt: differs from its free sources and the catalog's Pro entries",
    );
  });
});
