import { Textarea } from "./textarea";

export function Example() {
  return (
    <div className="max-w-md">
      <Textarea
        label="Meeting notes"
        autoResize
        rows={2}
        defaultValue={"Agenda\nBudget review\nHiring plan for Q3\nOpen questions from Tomas"}
        invalid
        description="Grows as you type."
      />
    </div>
  );
}
