"use client";

import { useState } from "react";
import { CodeField } from "./code-field";

export function Example() {
  const [state, setState] = useState<"idle" | "wrong" | "ok">("idle");
  return (
    <div className="grid max-w-sm gap-3">
      <CodeField
        label="Verification code"
        description="Try 123456."
        error={state === "wrong" ? "That code is not right." : undefined}
        onValueChange={() => setState("idle")}
        onComplete={(code) => setState(code === "123456" ? "ok" : "wrong")}
      />
      {state === "ok" ? <p className="text-ui-sm text-success-text">Phone verified.</p> : null}
    </div>
  );
}
