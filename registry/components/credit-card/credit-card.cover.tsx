import { CreditCard } from "./credit-card";

export const coverWidth = 448;

export function Cover() {
  return (
    <div className="relative h-[214px] w-[300px]">
      <CreditCard
        hue="iris"
        width={258}
        className="absolute start-0 top-0 -rotate-6 shadow-ui-lg"
        company="Larkmoor"
        contactless={false}
        mark="none"
      />
      <CreditCard
        variant="glass"
        width={258}
        className="absolute end-0 bottom-0 shadow-ui-lg"
        company="Larkmoor"
        number="4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
    </div>
  );
}
