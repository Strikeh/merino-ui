"use client";

import { Beam, BeamPoint } from "./beam";

const tile = "border border-border bg-surface-raised text-ui-base font-medium text-fg shadow-ui-sm";

export function Example() {
  return (
    <Beam
      label="A new order checks the stock and takes the payment, then it is packed"
      links={[
        { from: "order", to: "stock" },
        { from: "order", to: "payment" },
        { from: "stock", to: "pack" },
        { from: "payment", to: "pack" },
      ]}
      every={3000}
      className="w-full max-w-lg"
    >
      <div className="flex flex-col items-center gap-12 sm:flex-row sm:justify-between">
        <BeamPoint id="order" label="New order" className={`${tile} rounded-full px-5 py-3`}>
          New order
        </BeamPoint>
        <div className="flex gap-3 sm:flex-col sm:gap-6">
          <BeamPoint id="stock" label="Check stock" className={`${tile} rounded-card px-4 py-3`}>
            Check stock
          </BeamPoint>
          <BeamPoint id="payment" label="Take payment" className={`${tile} rounded-card px-4 py-3`}>
            Take payment
          </BeamPoint>
        </div>
        <BeamPoint id="pack" label="Pack" className={`${tile} rounded-card px-5 py-4`}>
          Pack
        </BeamPoint>
      </div>
    </Beam>
  );
}
