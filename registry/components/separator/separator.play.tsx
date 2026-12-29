import { Separator } from "./separator";

type Values = Record<string, string | number | boolean>;

/** The one line the settings panel changes, between the content each direction is for. */
export function Play({ values }: { values: Values }) {
  if (values.orientation === "vertical")
    return (
      <div className="flex h-6 items-center gap-3 text-ui-sm text-fg">
        <span>Overview</span>
        <Separator orientation="vertical" />
        <span>Orders</span>
      </div>
    );
  return (
    <div className="grid w-full max-w-64 gap-3 text-ui-base">
      <p className="font-(--merino-weight-medium) text-fg">Harbour Coffee</p>
      <Separator />
      <p className="text-fg-muted">Open every day from 8:00 to 17:00.</p>
    </div>
  );
}
