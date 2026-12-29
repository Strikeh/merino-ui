import { ModelPicker } from "./model-picker";

const models = [
  { id: "swift", name: "Swift", note: "Open to everyone" },
  { id: "studio", name: "Studio", note: "Needs a team account", tag: "Team", disabled: true },
];

export function Example() {
  return <ModelPicker label="Model for this project" models={models} />;
}
