"use client";

import { useState } from "react";
import { Calendar } from "./calendar";

export function DeliveryDay() {
  const [day, setDay] = useState<string | null>(null);
  return <Calendar value={day} onValueChange={setDay} aria-label="Delivery day" />;
}
