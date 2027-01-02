"use client";

import { useRef, useState } from "react";
import { Button } from "../button/button";
import { Beam, BeamPoint, type BeamActions } from "./beam";

const tile =
  "rounded-card border border-border bg-surface-raised px-4 py-3 text-ui-base font-medium text-fg shadow-ui-sm";

export function Example() {
  const beam = useRef<BeamActions>(null);
  const [received, setReceived] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <Beam
        label="Each sign-up is added to your mailing list"
        links={[{ from: "form", to: "list" }]}
        actionsRef={beam}
        every={false}
        onArrive={(id) => {
          if (id === "list") setReceived((n) => n + 1);
        }}
        className="w-full"
      >
        <div className="flex items-center justify-between gap-10">
          <BeamPoint id="form" label="Sign-up form" className={tile}>
            Sign-up form
          </BeamPoint>
          <BeamPoint id="list" label="Mailing list" className={tile}>
            Mailing list
            <span className="block text-ui-sm font-normal text-fg-muted tabular-nums">
              {received} added
            </span>
          </BeamPoint>
        </div>
      </Beam>
      <Button variant="secondary" onClick={() => beam.current?.send("form")}>
        Sign someone up
      </Button>
    </div>
  );
}
