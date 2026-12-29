import { Badge, type BadgeHue, type BadgeStatus, type BadgeVariant } from "./badge";

const statuses: Array<[BadgeStatus, string]> = [
  ["draft", "Draft"],
  ["review", "In review"],
  ["running", "Deploying"],
  ["pending", "Pending"],
  ["done", "Done"],
  ["paused", "Paused"],
  ["attention", "Needs attention"],
  ["failed", "Failed"],
];
const labels: Array<[BadgeHue, string]> = [
  ["azure", "Website"],
  ["cobalt", "Mobile"],
  ["iris", "Pro"],
  ["rose", "Design"],
  ["ember", "Legal"],
  ["heather", "Finance"],
  ["meadow", "Garden"],
  ["jade", "Sales"],
  ["glacier", "Support"],
];
const variants: BadgeVariant[] = ["subtle", "solid", "outline"];

export function Demo() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        {variants.map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-2">
            {statuses.map(([status, text]) => (
              <Badge key={status} status={status} variant={variant}>
                {text}
              </Badge>
            ))}
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          {statuses.map(([status, text]) => (
            <Badge key={status} status={status} size="sm">
              {text}
            </Badge>
          ))}
          <Badge render={<a href="#changelog" />} size="sm" tone="accent" variant="outline">
            Changelog
          </Badge>
        </div>
      </div>
      <div className="grid gap-2">
        {variants.map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-2">
            {labels.map(([hue, text]) => (
              <Badge key={hue} hue={hue} variant={variant}>
                {text}
              </Badge>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="badge"][data-tone="success"][data-variant="subtle"]',
  hook: "--merino-success-text",
  property: "color",
};

export const keyboardPath = [{ press: "Tab", expectFocus: 'a[data-slot="badge"]' }];
