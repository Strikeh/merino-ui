import { Calendar } from "./calendar";

type Values = Record<string, string | number | boolean>;

export function Play({ values }: { values: Values }) {
  return (
    <Calendar
      months={Number(values.months)}
      locale={String(values.weekStart)}
      aria-label="Delivery day"
      className="max-w-full justify-center max-[28rem]:flex-wrap"
    />
  );
}

/** The first day of the week follows the locale, so the setting picks one that starts on that day. */
export function snippet(values: Values) {
  // The preview passes a locale at every choice, so the line always names it.
  return {
    composite: { weekStart: [["locale", String(values.weekStart)] as [string, string]] },
  };
}
