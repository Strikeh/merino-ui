import { CreditCard } from "./credit-card";

export function SavedCard({ lastFour, name }: { lastFour: string; name: string }) {
  return (
    <CreditCard
      variant="gradient"
      hue="iris"
      company="Larkmoor"
      number={lastFour}
      holder={name}
      expires="08/29"
    />
  );
}
