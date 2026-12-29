"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Banner, type BannerTone } from "./banner";

type Values = Record<string, string | number | boolean>;

const MESSAGE = "Your trial ends in 3 days.";

/** The one banner the settings panel changes; once closed, a button brings it back. */
export function Play({ values }: { values: Values }) {
  const [open, setOpen] = useState(true);
  if (!open) return <Button onClick={() => setOpen(true)}>Show the banner again</Button>;
  return (
    <Banner
      tone={values.tone as BannerTone}
      closable={values.closable === true}
      open
      onOpenChange={setOpen}
      className="max-w-xl"
    >
      {MESSAGE}
    </Banner>
  );
}

export function snippet() {
  return { children: MESSAGE };
}
