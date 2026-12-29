import { Steps } from "./steps";

const order = {
  current: 2,
  steps: [
    { label: "Basket", href: "#basket" },
    { label: "Delivery", href: "#delivery" },
    { label: "Payment" },
    { label: "Confirmation" },
  ],
};

// Under 448 px four labels side by side stand close together, so the steps stand in a column. The
// box's own width decides, not the screen's: a narrow side panel counts too. CSS picks one of the two,
// so the page the server sends already has the right one, and screen readers skip the other. Their
// names differ because an accessibility test that loads no CSS finds both.
export function Example() {
  return (
    <div className="@container w-full">
      <Steps {...order} label="Order" className="hidden @md:block" />
      <Steps {...order} label="Order steps" orientation="vertical" className="@md:hidden" />
    </div>
  );
}
