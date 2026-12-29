import { Skeleton, SkeletonText } from "./skeleton";

export function Demo() {
  return (
    <div className="grid max-w-md gap-6" aria-busy="true">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" />
        <SkeletonText lines={2} className="flex-1" />
      </div>
      <Skeleton className="h-32" />
      <SkeletonText lines={4} />
      <Skeleton shape="text" animated={false} className="w-1/2" />
      <p className="text-ui-sm text-fg-muted">Loading your project</p>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="skeleton"][data-shape="rect"]',
  hook: "--merino-surface-active",
  property: "background-color",
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="skeleton"]:focus' }];
