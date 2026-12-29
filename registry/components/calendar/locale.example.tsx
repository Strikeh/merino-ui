"use client";

import { Calendar } from "./calendar";

export function Example() {
  return (
    <div className="grid w-fit gap-6 sm:grid-cols-2">
      <Calendar today="2026-12-21" locale="nl-BE" defaultValue="2026-12-24" aria-label="Datum" />
      <Calendar today="2026-12-21" locale="ar-EG" defaultValue="2026-12-24" aria-label="التاريخ" />
    </div>
  );
}
