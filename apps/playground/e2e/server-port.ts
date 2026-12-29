import { createServer, type AddressInfo } from "node:net";

/**
 * The port this run's web server listens on: one the system reports free when the run starts, never a
 * fixed one, so `pnpm e2e` in several checkouts at once never meets another checkout's server.
 *
 * Playwright evaluates the config again in every worker process. The first pick is kept in `variable`,
 * which the workers inherit, so they aim at the server the run started instead of a fresh port each.
 */
export async function serverPort(variable: string): Promise<number> {
  const kept = process.env[variable];
  if (kept) return Number(kept);
  const probe = createServer();
  await new Promise<void>((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", resolve);
  });
  const { port } = probe.address() as AddressInfo;
  await new Promise<void>((resolve) => probe.close(() => resolve()));
  process.env[variable] = String(port);
  return port;
}
