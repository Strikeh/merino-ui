import { CreditCard } from "./credit-card";

const card = {
  company: "Larkmoor",
  number: "5210 4478 9036 4821",
  holder: "Noor Vermeer",
  expires: "08/29",
};

export function Demo() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-6">
        <CreditCard {...card} />
        <CreditCard {...card} variant="soft" hue="iris" masked mark="petals" />
        <CreditCard {...card} variant="dark" number="4821" mark="hills" />
        <CreditCard {...card} variant="light" number="3702 884615 90374" />
        <CreditCard {...card} variant="gradient" hue="rose" masked mark="petals" />
        <CreditCard {...card} variant="light" band="bottom" masked mark="hills" />
        <CreditCard {...card} variant="brand" hue="cobalt" band="side" />
        <CreditCard {...card} variant="soft" hue="meadow" band="side" mark="petals" />
        <CreditCard {...card} width={240} variant="brand" hue="ember" band="bottom" masked />
      </div>
      <div className="flex flex-wrap gap-6 rounded-card bg-linear-to-r from-(--merino-info-300) via-(--merino-danger-200) to-(--merino-warning-300) p-4 sm:p-6">
        <CreditCard {...card} variant="glass" />
        <CreditCard {...card} variant="glass" band="bottom" masked mark="petals" />
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="credit-card"]',
  hook: "--merino-accent-700",
  property: "background-color",
  accent: true,
  themed: false,
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="credit-card"] :focus' }];
