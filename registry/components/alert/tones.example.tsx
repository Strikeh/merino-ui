import { Alert, AlertDescription, AlertTitle, type AlertTone } from "./alert";

const tones: Array<{ tone: AlertTone; title: string; text: string }> = [
  { tone: "neutral", title: "Draft saved", text: "Your changes are stored on this device." },
  { tone: "info", title: "New version available", text: "Reload to get the latest improvements." },
  { tone: "success", title: "Project published", text: "Everyone with the link can see it." },
  { tone: "warning", title: "Storage almost full", text: "You have used 92% of your space." },
  { tone: "danger", title: "Payment failed", text: "Your card was declined." },
];

export function Example() {
  return (
    <div className="grid w-full max-w-xl gap-3">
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
    </div>
  );
}
