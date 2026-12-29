"use client";

import { Avatar, AvatarFallback } from "../avatar/avatar";
import { List, ListItem, type ListVariant } from "./list";

type Values = Record<string, string | number | boolean>;

const people = [
  { name: "Ana Verbeke", email: "ana@studio.be", initials: "AV" },
  { name: "Tom De Smet", email: "tom@studio.be", initials: "TD" },
];

/** A short team list for the settings panel to restyle. */
export function Play({ values }: { values: Values }) {
  return (
    <List aria-label="Team" variant={values.variant as ListVariant} className="w-full max-w-sm">
      {people.map((person) => (
        <ListItem
          key={person.email}
          media={
            <Avatar>
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
          }
          title={person.name}
          description={person.email}
        />
      ))}
    </List>
  );
}

/** A look drawn small: two rows, with or without the frame around them. */
export function Sample({ value }: { value: string | number }) {
  return (
    <span
      className={`grid w-14 gap-1.5 rounded-control border px-2 py-1.5 ${
        value === "outline" ? "border-fg-subtle" : "border-transparent"
      }`}
    >
      <span className="h-0.5 rounded-full bg-fg-subtle" />
      <span className="h-0.5 rounded-full bg-fg-subtle" />
    </span>
  );
}

export function snippet() {
  return { children: "…", props: [`aria-label="Team"`] };
}
