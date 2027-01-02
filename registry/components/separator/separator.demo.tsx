import { Separator } from "./separator";

export function Demo() {
  return (
    <div className="grid max-w-md gap-8 text-ui-base text-fg">
      <div className="grid gap-3">
        <p className="font-(--merino-weight-medium)">Harbour Coffee</p>
        <p className="text-fg-muted">Roasters in Ghent since 2016.</p>
        <Separator />
        <p className="text-fg-muted">Open every day from 8:00 to 17:00.</p>
      </div>
      <div className="flex h-6 items-center gap-3 text-ui-sm">
        <span>Overview</span>
        <Separator orientation="vertical" />
        <span>Orders</span>
        <Separator orientation="vertical" />
        <span>Invoices</span>
      </div>
      <Separator label="or continue with email" />
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="separator"]:not([data-labelled])',
  hook: "--merino-hairline",
  property: "background-color",
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="separator"]:focus' }];
