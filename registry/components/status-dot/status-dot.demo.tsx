import { StatusDot } from "./status-dot";

const tones = ["neutral", "success", "warning", "danger"] as const;

export function Demo() {
  return (
    <ul className="flex flex-col gap-3">
      {tones.map((tone) => (
        <li key={tone} className="flex items-center gap-2 text-ui-base">
          <StatusDot tone={tone} label={`${tone} status`} />
          <span>
            {tone[0]?.toUpperCase()}
            {tone.slice(1)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export const themeProbe = {
  selector: '[data-slot="status-dot"][data-tone="success"]',
  hook: "--merino-success",
  property: "background-color",
  themed: false,
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="status-dot"]:focus' }];
