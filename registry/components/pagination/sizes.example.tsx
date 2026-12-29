import { Pagination } from "./pagination";

export function Example() {
  return (
    <div className="grid justify-items-center gap-4">
      <Pagination aria-label="Small pages" size="sm" defaultPage={2} pageCount={4} />
      <Pagination aria-label="Medium pages" defaultPage={2} pageCount={4} />
      <Pagination aria-label="Large pages" size="lg" defaultPage={2} pageCount={4} />
    </div>
  );
}
