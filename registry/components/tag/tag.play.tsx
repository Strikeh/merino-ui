"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Tag, type TagTone } from "./tag";

type Values = Record<string, string | number | boolean>;

const LABEL = "Design";

/** The one tag the settings panel changes; once removed, a button brings it back. */
export function Play({ values }: { values: Values }) {
  const [removed, setRemoved] = useState(false);
  if (removed) return <Button onClick={() => setRemoved(false)}>Bring the tag back</Button>;
  return (
    <Tag
      tone={values.tone as TagTone}
      size={values.size as "sm" | "md"}
      dot={values.dot === true}
      disabled={values.disabled === true}
      onRemove={() => setRemoved(true)}
    >
      {LABEL}
    </Tag>
  );
}

export function snippet() {
  return { children: LABEL, props: ["onRemove={remove}"] };
}
