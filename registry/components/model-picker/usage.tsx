import { ModelPicker } from "./model-picker";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

export function ReplyModel() {
  return <ModelPicker models={models} defaultValue="swift" />;
}
