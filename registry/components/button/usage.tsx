"use client";

import { Button } from "./button";

export function SaveBar({ saving, onSave }: { saving: boolean; onSave: () => void }) {
  return (
    <div className="flex gap-2">
      <Button variant="primary" loading={saving} onClick={onSave}>
        Save changes
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button render={<a href="/docs" />}>Read the docs</Button>
    </div>
  );
}
