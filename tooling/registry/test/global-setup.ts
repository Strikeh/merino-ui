import { sweepTempDirs } from "../src/temp-dirs.js";

// A killed or interrupted run never reaches the `afterAll` that removes its folders, as when turbo
// without `--continue` stops the other packages' runs. So each run removes what earlier ones left,
// before its first test and again after its last.
export default function setup(): () => void {
  sweepTempDirs();
  return () => sweepTempDirs();
}
