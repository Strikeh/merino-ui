/**
 * Takes every git setting of the shell and the person out of `env`, for tests that run git in
 * throwaway repositories: an address rewrite, forced signing, a hooks folder or a `GIT_DIR` set
 * there would otherwise decide what those repositories answer. The author is fixed because git
 * refuses to commit without one, and every folder is trusted because the person's own
 * `safe.directory` goes with their settings.
 */
export function isolateGit(env: NodeJS.ProcessEnv): void {
  for (const name of Object.keys(env)) if (name.startsWith("GIT_")) delete env[name];
  Object.assign(env, {
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "safe.directory",
    GIT_CONFIG_VALUE_0: "*",
    GIT_AUTHOR_NAME: "Test Author",
    GIT_AUTHOR_EMAIL: "author@example.test",
    GIT_COMMITTER_NAME: "Test Author",
    GIT_COMMITTER_EMAIL: "author@example.test",
  });
}
