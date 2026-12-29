import { Skeleton } from "./skeleton";

const rows = ["row-1", "row-2", "row-3", "row-4"];

export function Example() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading invoices"
      className="grid max-w-lg gap-3"
    >
      {rows.map((row) => (
        <div key={row} className="flex items-center gap-4">
          <Skeleton shape="text" className="w-32" />
          <Skeleton shape="text" className="flex-1" />
          <Skeleton shape="text" className="w-16" />
        </div>
      ))}
    </div>
  );
}
