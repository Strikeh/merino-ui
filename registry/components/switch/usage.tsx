"use client";

import { Switch } from "./switch";

export function Notifications() {
  return (
    <Switch
      label="Email notifications"
      description="Get a summary every morning."
      defaultChecked
      onCheckedChange={(checked) => console.log(checked)}
    />
  );
}
