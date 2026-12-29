"use client";

import { useEffect, useState } from "react";
import { Spinner } from "../spinner/spinner";
import { SearchField } from "./search-field";

const people = ["Ada Reyes", "Bram Peeters", "Chiara Rossi", "Dina Haddad"];

const find = (term: string) =>
  people.filter((name) => name.toLowerCase().includes(term.toLowerCase()));

export function Example() {
  const [wanted, setWanted] = useState("");
  const [answer, setAnswer] = useState({ term: "", names: people });
  const loading = wanted !== answer.term;

  useEffect(() => {
    // The delay stands for the server's answer; a newer search drops the older one.
    const reply = setTimeout(() => setAnswer({ term: wanted, names: find(wanted) }), 800);
    return () => clearTimeout(reply);
  }, [wanted]);

  return (
    <div className="w-full grid max-w-sm gap-3">
      <SearchField
        label="Search people"
        placeholder="Type a name"
        value={wanted}
        onValueChange={setWanted}
      />
      <div className="flex min-h-5 items-center">
        <Spinner label={loading ? "Searching" : ""} showLabel className={loading ? "" : "hidden"} />
        {loading ? null : (
          <p className="text-ui-sm text-fg-muted">
            {answer.names.length === 0 ? "Nobody matches." : `People found: ${answer.names.length}`}
          </p>
        )}
      </div>
      <ul aria-label="People" aria-busy={loading} className="grid gap-1 text-ui-base text-fg">
        {answer.names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
