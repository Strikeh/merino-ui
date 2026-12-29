import { Slider } from "./slider";

export function Demo() {
  return (
    <div className="grid max-w-md gap-8">
      <Slider label="Volume" showValue defaultValue={40} />
      <Slider
        label="Price range"
        showValue
        thumbLabels={["Minimum price", "Maximum price"]}
        defaultValue={[20, 70]}
      />
      <Slider size="sm" aria-label="Small slider" defaultValue={30} />
      <Slider size="lg" aria-label="Large slider" defaultValue={65} />
      <Slider label="Locked" showValue disabled defaultValue={50} />
      <div className="h-40">
        <Slider orientation="vertical" aria-label="Vertical slider" defaultValue={60} />
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="slider-indicator"]',
  hook: "--merino-track-on",
  property: "background-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="slider-thumb"] input' },
  {
    press: "End",
    expectAttr: {
      selector: '[data-slot="slider-thumb"] input',
      name: "aria-valuenow",
      value: "100",
    },
  },
];
