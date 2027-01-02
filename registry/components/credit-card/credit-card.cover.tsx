import { Lines } from "../../covers/kit";
import { CreditCard } from "./credit-card";

export const coverWidth = 448;
export const drawingPart = "[data-mark]";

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

export function Drawing() {
  return (
    <div data-mark className="h-[190px] w-[300px] rounded-[14px] bg-fg p-5">
      <Lines widths={["30%"]} bar="h-3" />
      <div className="mt-6 h-8 w-11 rounded-[6px] bg-surface-active" />
      <Lines className="mt-6" widths={["74%", "38%"]} />
    </div>
  );
}
