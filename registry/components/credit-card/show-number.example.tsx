"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { CreditCard } from "./credit-card";

export function Example() {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid w-full justify-items-center gap-4">
      <CreditCard
        variant="dark"
        company="Nimbrel"
        number="5210 4478 9036 4821"
        masked={!shown}
        holder="Noor Vermeer"
        expires="08/29"
      />
      <Button onClick={() => setShown((now) => !now)}>
        {shown ? "Hide number" : "Show number"}
      </Button>
    </div>
  );
}
