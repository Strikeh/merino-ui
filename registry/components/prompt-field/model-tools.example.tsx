"use client";

import { useState } from "react";
import { ModelPicker } from "../model-picker/model-picker";
import { PromptField } from "./prompt-field";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

export function Example() {
  const [model, setModel] = useState("swift");
  const [lastSent, setLastSent] = useState("");
  return (
    <div className="flex max-w-xl flex-col gap-2">
      <PromptField
        onSubmit={(value) => setLastSent(`${model}: ${value}`)}
        tools={<ModelPicker models={models} value={model} onValueChange={setModel} />}
      />
      <p className="text-ui-sm text-fg-muted">{lastSent}</p>
    </div>
  );
}
