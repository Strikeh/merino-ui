import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function Example() {
  return (
    <ChoiceCards legend="Plan" defaultValue="team" columns={3} className="w-full max-w-2xl">
      <ChoiceCard value="solo" title="Solo" hint="One person." price="€9 / month" />
      <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
      <ChoiceCard value="legacy" title="Legacy" hint="No longer sold." disabled />
    </ChoiceCards>
  );
}
