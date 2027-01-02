"use client";

import { useRef } from "react";
import { Beam, BeamPoint, type BeamActions } from "./beam";

export function OrderPath() {
  const beam = useRef<BeamActions>(null);
  return (
    <>
      <Beam
        label="The shop sends each order to the warehouse"
        links={[{ from: "shop", to: "warehouse" }]}
        actionsRef={beam}
        every={false}
      >
        <div className="flex justify-between gap-16">
          <BeamPoint id="shop" label="Shop" className="rounded-card border p-4">
            Shop
          </BeamPoint>
          <BeamPoint id="warehouse" label="Warehouse" className="rounded-card border p-4">
            Warehouse
          </BeamPoint>
        </div>
      </Beam>
      <button type="button" onClick={() => beam.current?.send("shop")}>
        Place an order
      </button>
    </>
  );
}
