import { Pagination, type PaginationProps, type PaginationVariant } from "./pagination";

type Values = Record<string, string | number | boolean>;

const PAGES = 5;

/** The one pager the settings panel changes. */
export function Play({ values }: { values: Values }) {
  return (
    <Pagination
      aria-label="Orders"
      variant={values.variant as PaginationVariant}
      size={values.size as PaginationProps["size"]}
      defaultPage={2}
      pageCount={PAGES}
    />
  );
}

/** How the panel draws a look: two page numbers, the first one current. */
export function Sample({ value }: { prop: string; value: string | number }) {
  const page = `flex size-5 items-center justify-center rounded-control border text-ui-xs ${value === "outline" ? "border-transparent bg-fill" : "border-transparent"}`;
  return (
    <span className="flex gap-1">
      <span className={`${page} bg-accent-subtle text-accent-text`}>1</span>
      <span className={`${page} text-fg`}>2</span>
    </span>
  );
}

export function snippet() {
  return { props: [`pageCount={${PAGES}}`] };
}
