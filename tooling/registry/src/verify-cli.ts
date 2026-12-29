import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runSteps, summary, type StepRun } from "./verify.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const steps = process.argv.slice(2);

function run(step: string): Promise<StepRun> {
  console.log(`\nverify: ${step}`);
  return new Promise((resolve, reject) => {
    // One string through the shell: on Windows pnpm is a .cmd file, which only a shell can start.
    const child = spawn(`pnpm run ${step}`, {
      cwd: root,
      shell: true,
      stdio: ["inherit", "pipe", "pipe"],
    });
    const chunks: Record<"stdout" | "stderr", Buffer[]> = { stdout: [], stderr: [] };
    for (const name of ["stdout", "stderr"] as const) {
      child[name].on("data", (chunk: Buffer) => {
        chunks[name].push(chunk);
        process[name].write(chunk);
      });
    }
    child.on("error", reject);
    // Each stream on its own, so a line of one is never cut by the other's.
    child.on("close", (code) =>
      resolve({
        code: code ?? 1,
        output: `${Buffer.concat(chunks.stdout).toString()}\n${Buffer.concat(chunks.stderr).toString()}`,
      }),
    );
  });
}

if (steps.length === 0) {
  console.error("Usage: verify-cli.ts <package script>...");
  process.exit(2);
}
const report = await runSteps(steps, run);
console.log(`\n${summary(steps, report)}`);
process.exitCode = report.failed.length > 0 ? 1 : 0;
