import { CreditCard } from "./credit-card";

export function Example() {
  return (
    <div className="relative isolate flex w-full max-w-3xl flex-wrap justify-center gap-6 overflow-hidden rounded-card bg-linear-to-r from-(--merino-info-300) via-(--merino-danger-200) to-(--merino-warning-300) p-6 sm:p-10">
      <span className="absolute start-[12%] top-[8%] -z-10 size-40 rounded-full bg-(--merino-warning-200)" />
      <span className="absolute end-[16%] bottom-[4%] -z-10 size-52 rounded-full bg-(--merino-info-200)" />
      <CreditCard
        variant="glass"
        width={300}
        company="Fernlight"
        number="5210 4478 9036 4821"
        holder="Noor Vermeer"
        expires="08/29"
      />
      <CreditCard
        variant="glass"
        band="bottom"
        width={300}
        company="Quillby"
        number="4821"
        holder="Noor Vermeer"
        expires="08/29"
        mark="petals"
      />
    </div>
  );
}
