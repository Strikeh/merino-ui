import { Spinner } from "./spinner";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Spinner size="sm" label="Loading, small" />
      <Spinner label="Loading, medium" />
      <Spinner size="lg" label="Loading, large" />
    </div>
  );
}
