import { Badge, type BadgeTone, type BadgeVariant } from "./badge";

const tones: Array<[BadgeTone, string]> = [
  ["neutral", "Neutral"],
  ["accent", "Accent"],
  ["info", "Info"],
  ["success", "Success"],
  ["warning", "Warning"],
  ["danger", "Danger"],
];
const variants: BadgeVariant[] = ["subtle", "solid", "outline"];

export function Example() {
  return (
    <div className="grid justify-items-center gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap justify-center gap-2">
          {tones.map(([tone, text]) => (
            <Badge key={tone} tone={tone} variant={variant}>
              {text}
            </Badge>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap justify-center gap-2">
        {tones.map(([tone, text]) => (
          <Badge key={tone} tone={tone} size="sm">
            {text}
          </Badge>
        ))}
      </div>
    </div>
  );
}
