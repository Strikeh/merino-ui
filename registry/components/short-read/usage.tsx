"use client";

import { Read, ShortRead } from "./short-read";

export function Article() {
  return (
    <ShortRead onValueChange={(value) => console.log(value)}>
      <h2>Why the evening sky turns red</h2>
      <p>
        <Read level={1}>Sunlight loses its blue on the long way through the air.</Read>{" "}
        <Read level={2}>Air scatters blue light far more than red.</Read>{" "}
        <Read level={3}>Near sunset the light crosses much more air.</Read>
      </p>
      <ul>
        <li data-read="2">Stay twenty minutes after sunset.</li>
        <li data-read="3">Choose an evening with thin, high clouds.</li>
      </ul>
    </ShortRead>
  );
}
