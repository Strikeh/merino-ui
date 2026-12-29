import { AsyncButton } from "./async-button";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <AsyncButton
        variant="primary"
        onAction={() => wait(1200)}
        successLabel="Saved"
        pendingLabel="Saving"
      >
        Save changes
      </AsyncButton>
      <AsyncButton
        onAction={() => wait(600).then(() => Promise.reject(new Error("offline")))}
        failedLabel="Try again"
      >
        Sync now
      </AsyncButton>
      <AsyncButton variant="soft" size="sm" onAction={() => wait(900)}>
        Send invite
      </AsyncButton>
      <AsyncButton disabled onAction={() => wait(100)}>
        Unavailable
      </AsyncButton>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="async-button"][data-variant="primary"]',
  hook: "--merino-button-primary-bg",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="async-button"][data-variant="primary"]' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="async-button"][data-variant="primary"]',
      name: "aria-busy",
      value: "true",
    },
  },
  { press: "Tab", expectFocus: '[data-slot="async-button"][data-variant="secondary"]' },
];
