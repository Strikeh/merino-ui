"use client";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

const team = [
  { initials: "ML", name: "Mara Lindqvist", role: "Design lead", city: "Ghent" },
  { initials: "TB", name: "Tomas Brandt", role: "Front-end engineer", city: "Leipzig" },
  { initials: "AO", name: "Ama Owusu", role: "Product manager", city: "Accra" },
];

export function Example() {
  return (
    <ul aria-label="Harbour redesign team" className="flex gap-2">
      {team.map((person) => (
        <li key={person.initials}>
          <HoverCard>
            <HoverCardTrigger
              href={`#${person.initials.toLowerCase()}`}
              aria-label={person.name}
              className="block rounded-full"
            >
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-accent-subtle text-ui-sm font-(--merino-weight-medium) text-accent-text pointer-coarse:size-(--merino-hit-min)"
              >
                {person.initials}
              </span>
            </HoverCardTrigger>
            <HoverCardContent size="sm" arrow>
              <p className="font-(--merino-weight-medium)">{person.name}</p>
              <p className="text-ui-sm text-fg-muted">
                {person.role} in {person.city}
              </p>
            </HoverCardContent>
          </HoverCard>
        </li>
      ))}
    </ul>
  );
}
