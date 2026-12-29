"use client";

import { useState } from "react";
import { TimeField } from "./time-field";

export function StartTime() {
  const [start, setStart] = useState<string | null>("09:30");
  return <TimeField label="Start time" value={start} onValueChange={setStart} />;
}
