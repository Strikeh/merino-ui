import { readFileSync } from "node:fs";
import path from "node:path";

/** The release version: the root package.json is the one place it is written. */
export function readVersion(root: string): string {
  const { version } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as {
    version?: string;
  };
  if (!version) throw new Error("package.json has no version");
  return version;
}

/**
 * The registry address chosen for the release, written into the public package.json as data. The
 * shipped check reads it here instead of from `build/`, whose own claim is what is being checked.
 */
export function readRegistryUrl(root: string): string | undefined {
  const json = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as {
    "merino-ui"?: { registryUrl?: string };
  };
  return json["merino-ui"]?.registryUrl;
}
