"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../button/button";
import { Kbd } from "../kbd/kbd";
import { Textarea } from "./textarea";

export function Example() {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [posted, setPosted] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() === "") return setError("Write a comment first.");
    setPosted("Comment sent.");
    setText("");
  }

  return (
    <form onSubmit={onSubmit} className="grid w-full max-w-md gap-3">
      <Textarea
        label="Comment"
        value={text}
        onValueChange={(next) => {
          setText(next);
          setError(undefined);
          setPosted("");
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }}
        error={error}
        description={
          <>
            <Kbd keys="Mod Enter" /> sends it.
          </>
        }
      />
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary">
          Send
        </Button>
        <span className="text-ui-sm text-fg-muted" aria-live="polite">
          {posted}
        </span>
      </div>
    </form>
  );
}
