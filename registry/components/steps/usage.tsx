import { Steps } from "./steps";

export function SetupSteps({ current }: { current: number }) {
  return (
    <Steps
      label="Workspace setup"
      current={current}
      steps={[
        { label: "Account", href: "/setup/account" },
        { label: "Workspace", href: "/setup/workspace" },
        { label: "Invite team" },
      ]}
    />
  );
}
