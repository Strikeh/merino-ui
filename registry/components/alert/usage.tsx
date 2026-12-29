"use client";

import { Button } from "../button/button";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "./alert";

export function PaymentFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <Alert tone="danger">
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>Your card was declined. Check the details and try again.</AlertDescription>
      <AlertActions>
        <Button size="sm" onClick={onRetry}>
          Try again
        </Button>
      </AlertActions>
    </Alert>
  );
}
