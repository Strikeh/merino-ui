import { PromptField } from "./prompt-field";

const remove = () => undefined;

export const coverWidth = 384;

export function Cover() {
  return (
    <PromptField
      className="w-[290px]"
      defaultValue="Draft a follow-up to Friday's call."
      files={[{ id: "notes", name: "call-notes.md" }]}
      onRemoveFile={remove}
    />
  );
}
