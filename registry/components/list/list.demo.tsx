import { Avatar, AvatarFallback } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { IconButton } from "../icon-button/icon-button";
import { List, ListItem } from "./list";

function MoreIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
      <circle cx="3.5" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="12.5" cy="8" r="1.25" />
    </svg>
  );
}

const people = [
  { name: "Ana Verbeke", email: "ana@studio.be", initials: "AV", role: "Admin" },
  { name: "Tom De Smet", email: "tom@studio.be", initials: "TD", role: "Member" },
  { name: "Lise Claes", email: "lise@studio.be", initials: "LC", role: "Member" },
];

export function Demo() {
  return (
    <List aria-label="Team" className="max-w-2xl">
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
          actions={
            <>
              <Badge variant="outline">{person.role}</Badge>
              <IconButton label={`Actions for ${person.name}`} variant="ghost" size="sm">
                <MoreIcon />
              </IconButton>
            </>
          }
        />
      ))}
    </List>
  );
}

export const themeProbe = {
  selector: '[data-slot="list"]',
  hook: "--merino-surface",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[aria-label="Actions for Ana Verbeke"]' },
  { press: "Tab", expectFocus: '[aria-label="Actions for Tom De Smet"]' },
];
