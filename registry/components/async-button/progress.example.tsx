"use client";

import { useState } from "react";
import { AsyncButton } from "./async-button";

const total = 4;

export function Example() {
  const [done, setDone] = useState(0);

  async function upload() {
    for (let photo = 0; photo < total; photo++) {
      setDone(photo);
      await new Promise((done) => setTimeout(done, 700));
    }
  }

  return (
    <AsyncButton
      variant="primary"
      pendingLabel={`Uploading ${done + 1} of ${total}`}
      successLabel="Uploaded"
      onAction={upload}
    >
      Upload {total} photos
    </AsyncButton>
  );
}
