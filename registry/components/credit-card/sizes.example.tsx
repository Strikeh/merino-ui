import { CreditCard } from "./credit-card";

export function Example() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {[240, 300, 380].map((width) => (
        <CreditCard
          key={width}
          width={width}
          hue="jade"
          company="Fernlight"
          number="4821"
          holder="Noor Vermeer"
          expires="08/29"
          mark="hills"
        />
      ))}
    </div>
  );
}
