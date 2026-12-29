"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup } from "./checkbox";

const files = ["invoice-march.pdf", "contract.pdf", "photos.zip"];

export function Example() {
  const [selected, setSelected] = useState<string[]>(["contract.pdf"]);
  const all = selected.length === files.length;
  return (
    <div className="grid gap-3">
      <Checkbox
        label="Select all files"
        checked={all}
        indeterminate={selected.length > 0 && !all}
        onCheckedChange={(next) => setSelected(next ? files : [])}
      />
      <CheckboxGroup legend="Files" value={selected} onValueChange={setSelected} className="ps-6">
        {files.map((file) => (
          <Checkbox key={file} label={file} value={file} />
        ))}
      </CheckboxGroup>
    </div>
  );
}
