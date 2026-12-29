import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function PlanPicker() {
  return (
    <ChoiceCards legend="Plan" defaultValue="team">
      <ChoiceCard value="solo" title="Solo" hint="One person." price="€9 / month" />
      <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
    </ChoiceCards>
  );
}
