"use client";

import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

const button =
  "inline-flex h-(--merino-control-h-md) cursor-pointer items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)";

export function Example() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState<string | null>(null);

  // The browser validates the required email field before this runs, so only a valid address arrives.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setError(undefined);
    setSent(typeof email === "string" ? email : null);
    setOpen(false);
  }

  return (
    <div className="grid justify-items-start gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={button}>Invite a teammate</DialogTrigger>
        <DialogContent size="lg">
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>
            This demo only records the invite on this page; no email is sent.
          </DialogDescription>
          <form id="invite-form" className="grid gap-2" onSubmit={onSubmit}>
            <label htmlFor="invite-email" className="text-ui-sm text-fg">
              Work email
            </label>
            <input
              id="invite-email"
              type="email"
              name="email"
              required
              onInvalid={(event) => {
                event.preventDefault();
                setError("Enter a valid work email.");
              }}
              defaultValue="amira.khoury@example.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "invite-error" : undefined}
              className="h-(--merino-control-h-md) rounded-control border border-(--merino-field-border) bg-(--merino-field-bg) shadow-(--merino-field-shadow) px-3 text-ui-base text-fg pointer-coarse:min-h-(--merino-hit-min)"
            />
            {error ? (
              <p id="invite-error" className="text-ui-sm text-danger-text">
                {error}
              </p>
            ) : null}
          </form>
          <DialogFooter>
            <DialogClose className={button}>Cancel</DialogClose>
            <button type="submit" form="invite-form" className={button}>
              Send invite
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {sent ? (
        <p className="text-ui-sm text-fg-muted" role="status">
          Simulated invite for {sent}; nothing was sent.
        </p>
      ) : null}
    </div>
  );
}
