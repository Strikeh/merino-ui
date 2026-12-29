import { CreditCard } from "./credit-card";

const looks = [
  { variant: "soft", hue: "cobalt", company: "Larkmoor", mark: "orbit" },
  { variant: "gradient", hue: "rose", company: "Quillby", mark: "petals" },
  { variant: "light", company: "Ostervale", mark: "hills" },
] as const;

export function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      {(["bottom", "side"] as const).flatMap((band) =>
        looks.map((look) => (
          <CreditCard
            key={`${band} ${look.company}`}
            {...look}
            band={band}
            width={300}
            number="4821"
            holder="Noor Vermeer"
            expires="08/29"
          />
        )),
      )}
    </div>
  );
}
