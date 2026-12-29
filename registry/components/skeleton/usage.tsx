import { Skeleton, SkeletonText } from "./skeleton";

export function ProfileLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading profile"
      className="flex items-center gap-3"
    >
      <Skeleton shape="circle" />
      <SkeletonText lines={2} className="w-48" />
    </div>
  );
}
