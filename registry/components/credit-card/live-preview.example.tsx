"use client";

import { useState } from "react";
import { TextField } from "../text-field/text-field";
import { CreditCard } from "./credit-card";

export function Example() {
  const [number, setNumber] = useState("5210 4478");
  const [holder, setHolder] = useState("Noor Vermeer");
  const [expires, setExpires] = useState("");
  return (
    <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-8">
      {/* The fields already say all of this, so the picture stays silent. */}
      <div aria-hidden="true" className="flex w-80 max-w-full">
        <CreditCard
          variant="gradient"
          hue="heather"
          company="Quillby"
          number={number.replace(/\D/g, "").padEnd(16, "•")}
          holder={holder || "Name on card"}
          expires={expires || "MM/YY"}
          mark="petals"
        />
      </div>
      <div className="grid min-w-60 flex-1 gap-4">
        <TextField
          label="Card number"
          inputMode="numeric"
          autoComplete="cc-number"
          maxLength={19}
          value={number}
          onValueChange={setNumber}
        />
        <TextField
          label="Name on card"
          autoComplete="cc-name"
          value={holder}
          onValueChange={setHolder}
        />
        <TextField
          label="Expiry date"
          placeholder="MM/YY"
          autoComplete="cc-exp"
          maxLength={5}
          value={expires}
          onValueChange={setExpires}
        />
      </div>
    </div>
  );
}
