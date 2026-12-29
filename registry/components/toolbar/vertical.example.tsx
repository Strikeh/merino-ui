"use client";

import { useState } from "react";
import { Toolbar, ToolbarSeparator, ToolbarToggle, ToolbarButton } from "./toolbar";

const tools = ["Select", "Draw", "Text"];

export function Example() {
  const [tool, setTool] = useState("Select");
  return (
    <div className="flex items-start gap-4">
      <Toolbar aria-label="Drawing tools" orientation="vertical">
        {tools.map((name) => (
          <ToolbarToggle key={name} pressed={tool === name} onPressedChange={() => setTool(name)}>
            {name}
          </ToolbarToggle>
        ))}
        <ToolbarSeparator orientation="horizontal" />
        <ToolbarButton>Clear</ToolbarButton>
      </Toolbar>
      <p className="pt-2 text-ui-sm text-fg-muted" aria-live="polite">
        {tool} tool
      </p>
    </div>
  );
}
