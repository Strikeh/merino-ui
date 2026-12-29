import { Radio, RadioGroup } from "./radio-group";

export function Demo() {
  return (
    <div className="grid max-w-md gap-8">
      <RadioGroup legend="Plan" description="You can change it later." defaultValue="team">
        <Radio value="free" label="Free" description="For a single project." />
        <Radio value="team" label="Team" description="Up to ten people." />
        <Radio value="scale" label="Scale" />
        <Radio value="legacy" label="Legacy" disabled />
      </RadioGroup>
      <RadioGroup legend="Density" orientation="horizontal" defaultValue="comfortable">
        <Radio value="compact" label="Compact" />
        <Radio value="comfortable" label="Comfortable" />
      </RadioGroup>
      <RadioGroup legend="Billing" invalid>
        <Radio value="monthly" label="Monthly" />
        <Radio value="yearly" label="Yearly" />
      </RadioGroup>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="radio"][data-checked]:not([data-disabled])',
  hook: "--merino-accent",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="radio"][data-checked]' },
  {
    press: "ArrowDown",
    expectAttr: {
      selector: '[data-slot="radio"][data-checked]',
      name: "aria-checked",
      value: "true",
    },
  },
];
