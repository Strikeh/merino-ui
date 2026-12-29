"use client";

import { Skeleton, SkeletonText, type SkeletonShape } from "./skeleton";

type Values = Record<string, string | number | boolean>;

/** The one placeholder the settings panel changes; text lines are SkeletonText's. */
export function Play({ values }: { values: Values }) {
  const animated = values.animated === true;
  return (
    <div aria-busy="true" className="flex w-full max-w-sm justify-center">
      {values.shape === "text" ? (
        <SkeletonText lines={Number(values.lines)} animated={animated} className="w-full" />
      ) : (
        <Skeleton
          shape={values.shape as SkeletonShape}
          animated={animated}
          className={values.shape === "rect" ? "h-32 w-full" : undefined}
        />
      )}
    </div>
  );
}

export function snippet(values: Values) {
  return {
    ...(values.shape === "text" ? { name: "SkeletonText" } : null),
    composite: {
      shape: (values.shape === "circle" ? [["shape", "circle"]] : []) as [string, string][],
    },
  };
}
