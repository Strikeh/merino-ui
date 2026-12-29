import { Pagination } from "./pagination";

export function Example() {
  return (
    <div className="grid gap-2">
      <Pagination
        aria-label="Audit log"
        variant="outline"
        defaultPage={25}
        pageCount={60}
        siblingCount={2}
        boundaryCount={2}
      />
      <p className="text-ui-sm text-fg-muted">Two neighbours and two edge pages stay visible.</p>
    </div>
  );
}
