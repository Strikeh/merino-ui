import { ModelPicker, type Model } from "./model-picker";

const models: Model[] = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "steady", name: "Steady", note: "Everyday writing and code", tag: "New" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
  { id: "studio", name: "Studio", note: "Needs a team plan", disabled: true },
];

/** `open` starts the list open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  return (
    <div className="grid min-h-72 content-start justify-items-start gap-4">
      <ModelPicker
        models={models}
        defaultValue="steady"
        defaultEffort="medium"
        defaultOpen={open === true}
      />
      <ModelPicker label="Model for summaries" models={models} />
      <ModelPicker label="Model for translation" models={models} defaultEffort="low" disabled />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="model-picker-popup"]',
  hook: "--merino-sheet",
  property: "background-color",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="model-picker-trigger"]' },
  { press: "Enter", expectVisible: '[data-slot="model-picker-popup"]' },
  { press: "ArrowDown", expectFocus: '[data-slot="model-picker-item"][data-highlighted]' },
  { press: "Escape", expectFocus: '[data-slot="model-picker-trigger"]' },
  { press: "Tab", expectFocus: '[data-slot="model-picker-effort"] [data-checked]' },
  { press: "ArrowRight", expectFocus: '[data-slot="model-picker-effort"] [data-checked]' },
];
