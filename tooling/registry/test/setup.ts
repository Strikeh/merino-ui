import { beforeEach } from "vitest";
import { isolateGit } from "./git-env.js";

// Here and not in a hook: some test files run git while they load.
isolateGit(process.env);

// The export tests are synchronous and one file runs for over a minute. Vitest's worker reports to
// the runner over RPC with a 60-second timeout, and the answer is only read when the event loop
// turns, so a file that never yields fails with "Timeout calling onTaskUpdate" though every test
// passed. One turn before each test keeps every wait well under that limit.
beforeEach(() => new Promise<void>((resolve) => setImmediate(resolve)));
