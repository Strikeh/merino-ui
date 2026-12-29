import { Avatar, AvatarFallback, AvatarGroup, type AvatarSize } from "./avatar";

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];
const team = ["NB", "OH", "PN", "WM", "QL", "RS", "TV"];

export function Example() {
  return (
    <div className="grid justify-items-start gap-4">
      {sizes.map((size) => (
        <AvatarGroup key={size} label={`Design team, size ${size}`} size={size}>
          {team.map((initials) => (
            <Avatar key={initials} size={size}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      ))}
    </div>
  );
}
