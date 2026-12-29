import { useState } from "react";
import { Button } from "../button/button";
import { Alert, AlertActions, AlertDescription, AlertTitle, type AlertTone } from "./alert";

const tones: Array<{ tone: AlertTone; title: string; text: string }> = [
  { tone: "neutral", title: "Draft saved", text: "Your changes are stored on this device." },
  { tone: "info", title: "New version available", text: "Reload to get the latest improvements." },
  { tone: "success", title: "Project published", text: "Everyone with the link can see it." },
  { tone: "warning", title: "Storage almost full", text: "You have used 92% of your space." },
  { tone: "danger", title: "Payment failed", text: "Your card was declined." },
];

export function Demo() {
  const [visible, setVisible] = useState(true);
  return (
    <div className="grid max-w-xl gap-3">
      {tones.map(({ tone, title, text }) => (
        <Alert key={tone} tone={tone}>
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{text}</AlertDescription>
        </Alert>
      ))}
      <Alert tone="warning" variant="outline">
        <AlertTitle>Outline variant</AlertTitle>
        <AlertDescription>
          Keeps the page surface and marks the tone with the border.
        </AlertDescription>
      </Alert>
      {visible ? (
        <Alert tone="info" onDismiss={() => setVisible(false)}>
          <AlertTitle>Invite sent</AlertTitle>
          <AlertDescription>We emailed three people on your team.</AlertDescription>
          <AlertActions>
            <Button size="sm">View invites</Button>
          </AlertActions>
        </Alert>
      ) : (
        <Button size="sm" onClick={() => setVisible(true)}>
          Show the invite alert again
        </Button>
      )}
      <Alert tone="danger">
        <AlertTitle>Fix 2 fields to send the invoice</AlertTitle>
        <AlertDescription>
          <ul className="grid list-disc gap-1 ps-4">
            <li>
              <a
                href="#client-email"
                className="underline decoration-current/40 underline-offset-2 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
              >
                Enter the client&apos;s email address
              </a>
            </li>
            <li>
              <a
                href="#due-date"
                className="underline decoration-current/40 underline-offset-2 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
              >
                Choose a due date after the invoice date
              </a>
            </li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="alert"][data-tone="success"][data-variant="subtle"]',
  hook: "--merino-success-subtle",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="alert-actions"] button' },
  { press: "Tab", expectFocus: '[data-slot="alert-dismiss"]' },
  { press: "Enter", expectHidden: '[data-slot="alert-dismiss"]' },
];
