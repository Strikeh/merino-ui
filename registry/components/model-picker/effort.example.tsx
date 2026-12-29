"use client";

import { useState } from "react";
import { ModelPicker, type Effort } from "./model-picker";

const models = [
  { id: "swift", name: "Swift", note: "Short answers, right away" },
  { id: "thorough", name: "Thorough", note: "Works through long documents" },
];

export function Example() {
  const [model, setModel] = useState("thorough");
  const [effort, setEffort] = useState<Effort>("high");
  return (
    <div className="grid justify-items-start gap-2">
      <ModelPicker
        models={models}
        value={model}
        onValueChange={setModel}
        effort={effort}
        onEffortChange={setEffort}
      />
      <p className="text-ui-sm text-fg-muted">
        Request: {model}, {effort} effort
      </p>
    </div>
  );
}
