import { Progress } from "./progress";

export function Demo() {
  return (
    <div className="grid max-w-md gap-6">
      <Progress label="Uploading report" value={64} showValue />
      <Progress label="Import finished" value={100} tone="success" showValue />
      <Progress label="Storage almost full" value={92} tone="warning" showValue />
      <Progress label="Sync failed" value={38} tone="danger" showValue />
      <Progress label="Preparing export" value={null} />
      <div className="flex flex-wrap items-center gap-6">
        <Progress shape="ring" size="lg" label="Uploading 3 files" value={64} showValue />
        <Progress shape="ring" aria-label="Medium ring" value={40} showValue tone="success" />
        <Progress shape="ring" size="sm" aria-label="Small ring" value={40} />
      </div>
      <div className="grid gap-3">
        <Progress aria-label="Small bar" size="sm" value={40} />
        <Progress aria-label="Medium bar" size="md" value={40} />
        <Progress aria-label="Large bar" size="lg" value={40} />
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="progress-indicator"]',
  hook: "--merino-track-on",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectHidden: '[data-slot="progress"]:focus, [data-slot="progress"] :focus' },
];
