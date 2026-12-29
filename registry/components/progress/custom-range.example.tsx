import { Progress } from "./progress";

export function Example() {
  return (
    <div className="grid max-w-md gap-6">
      <Progress
        label="Storage used"
        value={11.4}
        max={15}
        showValue
        format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 1 }}
      />
      <Progress
        label="Fundraising goal"
        value={18500}
        max={25000}
        tone="success"
        showValue
        format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
      />
    </div>
  );
}
