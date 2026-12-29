"use client";

import { Read, ShortRead, type ShortReadValue } from "./short-read";

type Values = Record<string, string | number | boolean>;

const startOf = (values: Values): ShortReadValue =>
  values.start === "all" ? "all" : Number(values.start);

export function Play({ values }: { values: Values }) {
  return (
    <ShortRead
      // A new starting time takes effect on a new piece.
      key={String(values.start)}
      defaultValue={startOf(values)}
      wordsPerMinute={Number(values.wordsPerMinute)}
      className="w-full max-w-sm"
    >
      <h3>Why the evening sky turns red</h3>
      <p>
        <Read level={1}>Sunlight loses its blue on the long way through the air.</Read>{" "}
        <Read level={2}>Air scatters blue light almost six times as much as red.</Read>{" "}
        <Read level={3}>Near sunset the light crosses far more air than at noon.</Read>
      </p>
      <ul>
        <li data-read="2">Stay at least twenty minutes after sunset.</li>
        <li data-read="3">Choose an evening with thin, high clouds.</li>
        <li>Find an open view to the west.</li>
      </ul>
    </ShortRead>
  );
}

export function snippet(values: Values) {
  return {
    children: "{article}",
    composite: {
      start:
        values.start === "all"
          ? []
          : ([["defaultValue", Number(values.start)]] as [string, number][]),
    },
  };
}
