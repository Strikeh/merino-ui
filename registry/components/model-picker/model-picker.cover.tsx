import { ModelPicker } from "./model-picker";

export const coverWidth = 384;

export function Cover() {
  return (
    <div className="flex w-[290px] justify-start self-start pt-7">
      <ModelPicker
        defaultOpen
        defaultValue="steady"
        models={[
          { id: "swift", name: "Swift", note: "Short answers, right away" },
          { id: "steady", name: "Steady", note: "Everyday writing and code", tag: "New" },
          { id: "thorough", name: "Thorough", note: "Works through long documents" },
        ]}
      />
    </div>
  );
}
