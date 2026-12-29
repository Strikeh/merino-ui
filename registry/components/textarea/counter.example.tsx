"use client";

import { useState } from "react";
import { Textarea } from "./textarea";

export function Example() {
  const [text, setText] = useState("Thanks for the quick delivery.");
  return (
    <div className="max-w-md">
      <Textarea
        label="Review"
        value={text}
        onValueChange={setText}
        maxLength={120}
        showCount
        rows={4}
        description="Shown next to your name on the product page."
      />
    </div>
  );
}
