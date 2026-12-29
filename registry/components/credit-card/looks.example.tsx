import { CreditCard } from "./credit-card";

export function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <CreditCard
        hue="iris"
        company="Larkmoor"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
      <CreditCard
        variant="soft"
        hue="iris"
        company="Fernlight"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="petals"
      />
      <CreditCard
        variant="gradient"
        hue="iris"
        company="Quillby"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="hills"
      />
      <CreditCard
        variant="light"
        company="Ostervale"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
      <CreditCard
        variant="dark"
        company="Nimbrel"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="petals"
      />
    </div>
  );
}
