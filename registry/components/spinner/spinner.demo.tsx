import { Spinner } from "./spinner";

export function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
      <Spinner label="Loading invoices" showLabel />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="spinner"][role="status"]',
  hook: "--merino-track-on",
  property: "color",
  accent: true,
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="spinner"]:focus' }];
