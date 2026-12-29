"use client";

import { useState } from "react";
import { DatePicker } from "./date-picker";

export function DueDate() {
  const [due, setDue] = useState<string | null>(null);
  return <DatePicker label="Due date" value={due} onValueChange={setDue} />;
}
