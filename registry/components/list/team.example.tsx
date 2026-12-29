import { Avatar, AvatarFallback } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { IconButton } from "../icon-button/icon-button";
import { List, ListItem } from "./list";

const members = [
  { name: "Ana Verbeke", initials: "AV", role: "Admin" },
  { name: "Tom De Smet", initials: "TD", role: "Member" },
  { name: "Lise Claes", initials: "LC", role: "Member" },
];

export function Example() {
  return (
    <List aria-label="Project team" className="w-full max-w-md">
      {members.map((member) => (
        <ListItem
          key={member.name}
          media={
            <Avatar>
              <AvatarFallback>{member.initials}</AvatarFallback>
            </Avatar>
          }
          title={member.name}
          actions={
            <>
              <Badge variant="outline">{member.role}</Badge>
              <IconButton label={`Actions for ${member.name}`} variant="ghost" size="sm">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
                  <circle cx="3.5" cy="8" r="1.25" />
                  <circle cx="8" cy="8" r="1.25" />
                  <circle cx="12.5" cy="8" r="1.25" />
                </svg>
              </IconButton>
            </>
          }
        />
      ))}
    </List>
  );
}
