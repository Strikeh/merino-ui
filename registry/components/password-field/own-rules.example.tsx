"use client";

import { createPasswordRules, PasswordField } from "./password-field";

const rules = createPasswordRules({
  minLength: 10,
  labels: {
    length: "10 tekens of meer",
    case: "Hoofdletters en kleine letters",
    number: "Een cijfer",
    symbol: "Een symbool",
  },
});

export function Example() {
  return (
    <div className="w-full max-w-md">
      <PasswordField
        label="Nieuw wachtwoord"
        rules={rules}
        minLength={10}
        strength
        defaultValue="Zeilboot2026"
        messages={{
          show: "Wachtwoord tonen",
          hide: "Wachtwoord verbergen",
          strength: "Sterkte van het wachtwoord",
          met: "voldaan",
          notMet: "niet voldaan",
          levels: {
            empty: "",
            "too-short": "Te kort",
            weak: "Zwak",
            fair: "Redelijk",
            good: "Goed",
            strong: "Sterk",
          },
          status: (word, met, total) => `${word}. ${met} van ${total} regels voldaan.`,
          hint: (hint, { levels }) => {
            switch (hint.kind) {
              case "start":
                return `Gebruik ${hint.minLength} tekens of meer.`;
              case "more":
                return `Nog ${hint.count} ${hint.count === 1 ? "teken" : "tekens"}`;
              case "length":
                return `Nog ${hint.count} ${hint.count === 1 ? "teken" : "tekens"} voor ${levels[hint.next]}`;
              case "mix":
                return "Gebruik ook hoofdletters, cijfers of symbolen";
              case "add":
                return `Voeg ${hint.count === 1 ? "een ander soort" : `${hint.count} andere soorten`} teken toe voor ${levels[hint.next]}`;
              case "avoid-word":
                return "Vermijd bekende woorden zoals wachtwoord";
              case "avoid-run":
                return "Vermijd reeksen zoals 1234 of abcd";
              case "avoid-repeat":
                return "Vermijd hetzelfde teken vaak na elkaar";
              case "avoid-context":
                return "Vermijd je naam of de naam van deze site";
            }
          },
        }}
      />
    </div>
  );
}
