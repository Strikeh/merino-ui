"use client";

import { useState } from "react";
import { AsyncButton } from "../async-button/async-button";
import { PasswordField } from "./password-field";

const REFUSED = "Tick every rule to save this password.";

export function Example() {
  const [password, setPassword] = useState("");
  const [allMet, setAllMet] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  return (
    <section
      aria-labelledby="change-password-title"
      className="flex w-full max-w-md flex-col gap-5 rounded-card border border-(--merino-card-border) bg-surface p-6 shadow-(--merino-card-shadow)"
    >
      <h3 id="change-password-title" className="text-ui-base font-medium text-fg">
        Change password
      </h3>
      <PasswordField
        label="New password"
        rules
        strength
        suggest
        value={password}
        onValueChange={(next) => {
          setPassword(next);
          // Clearing the error as the person edits lets the next refused save nudge again.
          setError(undefined);
        }}
        onStrengthChange={({ met, total }) => setAllMet(met === total)}
        error={error}
      />
      <div className="flex justify-end">
        <AsyncButton
          variant="primary"
          pendingLabel="Saving"
          successLabel="Saved"
          failedLabel="Not saved"
          onAction={async () => {
            if (!allMet) {
              setError(REFUSED);
              throw new Error(REFUSED);
            }
            setError(undefined);
            await new Promise((resolve) => setTimeout(resolve, 1200));
          }}
        >
          Save password
        </AsyncButton>
      </div>
    </section>
  );
}
