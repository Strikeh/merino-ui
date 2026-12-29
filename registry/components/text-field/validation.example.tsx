"use client";

import { useState } from "react";
import { TextField } from "./text-field";

export function Example() {
  const [email, setEmail] = useState("amelie.dubois@");
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  return (
    <div className="max-w-md">
      <TextField
        label="Work email"
        type="email"
        value={email}
        onValueChange={setEmail}
        description="Invoices are sent to this address."
        error={valid ? undefined : "Enter an address like name@company.com."}
      />
    </div>
  );
}
