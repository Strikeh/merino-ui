"use client";

import { useRef, useState } from "react";
import { TextField } from "../text-field/text-field";
import { Tag } from "./tag";

export function Example() {
  const [emails, setEmails] = useState(["ana@studio.be", "tom@studio.be"]);
  const [address, setAddress] = useState("");
  const field = useRef<HTMLInputElement>(null);

  return (
    <form
      className="grid w-full max-w-sm gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const email = address.trim();
        if (email && !emails.includes(email)) setEmails([...emails, email]);
        setAddress("");
      }}
    >
      <TextField
        label="Send a copy to"
        description="Press Enter to add an address."
        type="email"
        value={address}
        onValueChange={setAddress}
        inputRef={field}
      />
      <ul aria-label="Recipients" className="flex flex-wrap gap-2">
        {emails.map((email) => (
          <li className="max-w-full" key={email}>
            <Tag
              onRemove={() => {
                setEmails(emails.filter((other) => other !== email));
                field.current?.focus();
              }}
            >
              {email}
            </Tag>
          </li>
        ))}
      </ul>
    </form>
  );
}
