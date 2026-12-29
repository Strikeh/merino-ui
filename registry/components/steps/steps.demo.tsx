import { Steps } from "./steps";

const onboarding = [
  { label: "Account", href: "#account" },
  { label: "Workspace" },
  { label: "Invite team" },
];

const invoice = [
  { label: "Client", description: "Acme Studio", href: "#client" },
  { label: "Line items", description: "3 items, €1,240", href: "#items" },
  { label: "Review", description: "Check totals and tax" },
  { label: "Send", description: "Email or download" },
];

export function Demo() {
  return (
    <div className="grid w-full max-w-2xl gap-10">
      <Steps steps={onboarding} current={1} label="Workspace setup" />
      <Steps steps={invoice} current={2} orientation="vertical" label="New invoice" />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="steps-item"][data-state="done"] [data-slot="steps-marker"]',
  hook: "--merino-accent",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="steps-link"]' },
  { press: "Tab", expectFocus: '[data-orientation="vertical"] [data-slot="steps-link"]' },
];
