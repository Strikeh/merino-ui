import { Skeleton, SkeletonText } from "./skeleton";

export function Example() {
  return (
    <div className="grid w-full max-w-md gap-6" aria-busy="true">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" />
        <SkeletonText lines={2} className="flex-1" />
      </div>
      <Skeleton className="h-32" />
      <SkeletonText lines={4} />
      <p className="text-ui-sm text-fg-muted">Loading your project</p>
    </div>
  );
}
