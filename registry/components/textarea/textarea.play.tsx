import { Textarea } from "./textarea";

type Values = Record<string, string | number | boolean>;

const LABEL = "Message";

const LIMIT = 160;

export function Play({ values }: { values: Values }) {
  const counted = values.counter === "on";
  return (
    <div className="w-full max-w-xs">
      <Textarea
        // A field that grew keeps its height; a new one starts from its rows again.
        key={String(values.autoResize)}
        label={LABEL}
        size={values.size as "sm" | "md" | "lg"}
        autoResize={values.autoResize === true}
        showCount={counted}
        maxLength={counted ? LIMIT : undefined}
        defaultValue={
          "Thanks for the update.\nThe new dates work for us.\nWe will send the files on Friday.\n\nSpeak soon."
        }
        invalid={values.invalid === true}
        disabled={values.disabled === true}
      />
    </div>
  );
}

/** The count needs a limit, so one setting stands for both props. */
export function snippet(values: Values) {
  return {
    props: [`label="${LABEL}"`],
    composite: {
      counter:
        values.counter === "on"
          ? ([
              ["showCount", true],
              // A snippet's values are text or true, so a number is written with its name.
              [`maxLength={${LIMIT}}`, true],
            ] as [string, boolean][])
          : [],
    },
  };
}
