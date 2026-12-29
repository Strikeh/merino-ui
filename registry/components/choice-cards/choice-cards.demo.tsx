import { ChoiceCard, ChoiceCards } from "./choice-cards";

export function Demo() {
  return (
    <div className="grid max-w-2xl gap-8">
      <ChoiceCards
        legend="Plan"
        description="You can change it later."
        defaultValue="team"
        columns={3}
      >
        <ChoiceCard
          value="solo"
          title="Solo"
          hint="One person, unlimited projects."
          price="€9 / month"
        />
        <ChoiceCard value="team" title="Team" hint="Up to ten people." price="€29 / month" />
        <ChoiceCard value="legacy" title="Legacy" hint="No longer sold." disabled />
      </ChoiceCards>
      <ChoiceCards
        type="checkbox"
        legend="Add-ons"
        defaultValue={["backup"]}
        columns={2}
        error="Pick at least one."
      >
        <ChoiceCard value="backup" title="Backups" hint="Daily, kept for 30 days." price="€5" />
        <ChoiceCard value="sso" title="Single sign-on" hint="Okta, Entra and Google." price="€12" />
      </ChoiceCards>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="choice-card"][data-checked]:not([data-disabled])',
  hook: "--merino-track-on",
  property: "border-top-color",
  accent: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="choice-card"][data-checked]' },
  {
    press: "ArrowRight",
    expectAttr: {
      selector: '[data-slot="choice-card"][data-checked]',
      name: "aria-checked",
      value: "true",
    },
  },
];
