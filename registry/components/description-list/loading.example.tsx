"use client";

import { useState } from "react";
import { Skeleton } from "../skeleton/skeleton";
import { DescriptionItem, DescriptionList } from "./description-list";

const facts = [
  { label: "Client", value: "Acme Studio", width: "w-28" },
  { label: "Amount", value: "€4,820.00", width: "w-20" },
  { label: "Due", value: "23 January 2027", width: "w-32" },
];

export function Example() {
  const [waiting, setWaiting] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-4">
      {/* The labels are known before the data, so only the values are placeholders. */}
      <DescriptionList aria-busy={waiting}>
        {facts.map((fact) => (
          <DescriptionItem key={fact.label} label={fact.label}>
            {waiting ? (
              <>
                <Skeleton shape="text" className={`my-1 ${fact.width}`} />
                <span className="sr-only">Loading</span>
              </>
            ) : (
              fact.value
            )}
          </DescriptionItem>
        ))}
      </DescriptionList>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setWaiting((value) => !value)}
      >
        {waiting ? "Finish loading" : "Load again"}
      </button>
    </div>
  );
}
