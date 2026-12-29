import { Alert, AlertDescription, AlertTitle } from "../alert/alert";
import { Steps } from "./steps";

export function Example() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      <Steps
        label="Upgrade to Team"
        current={1}
        steps={[
          { label: "Plan", href: "#plan" },
          {
            label: "Payment",
            description: <span className="text-danger-text">Card declined</span>,
          },
          { label: "Confirm" },
        ]}
      />
      <Alert tone="danger">
        <AlertTitle>The bank declined this card</AlertTitle>
        <AlertDescription>
          Nothing was charged. Check the number and expiry date, or use another card.
        </AlertDescription>
      </Alert>
    </div>
  );
}
