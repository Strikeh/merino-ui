import { Skeleton, SkeletonText } from "./skeleton";

export function Example() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading article"
      className="grid max-w-sm gap-3 rounded-card border border-hairline p-4"
    >
      <Skeleton animated={false} className="h-40" />
      <Skeleton shape="text" animated={false} className="w-2/3" />
      <SkeletonText lines={2} animated={false} />
    </div>
  );
}
