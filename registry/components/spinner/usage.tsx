import { Spinner } from "./spinner";

export function InvoicesLoading() {
  return <Spinner label="Loading invoices" showLabel delay={300} />;
}
