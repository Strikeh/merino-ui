"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "./toggle";

export function Example() {
  const [view, setView] = useState(["list"]);
  return (
    <ToggleGroup aria-label="View" value={view} onValueChange={setView}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
      <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
    </ToggleGroup>
  );
}
