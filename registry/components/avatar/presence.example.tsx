import { Avatar, AvatarFallback, AvatarImage } from "./avatar";

const nadia = new URL("./pictures/nadia-berg.webp", import.meta.url).href;
const omar = new URL("./pictures/omar-haddad.webp", import.meta.url).href;
const petra = new URL("./pictures/petra-novak.webp", import.meta.url).href;

const people = [
  { name: "Nadia Berg", picture: nadia, initials: "NB", status: "success", label: "Online" },
  { name: "Omar Haddad", picture: omar, initials: "OH", status: "warning", label: "Away" },
  {
    name: "Petra Novak",
    picture: petra,
    initials: "PN",
    status: "danger",
    label: "Do not disturb",
  },
] as const;

export function Example() {
  return (
    <ul className="grid gap-3">
      {people.map((person) => (
        <li key={person.name} className="flex items-center gap-3 text-ui-base text-fg">
          <Avatar status={person.status} statusLabel={person.label}>
            <AvatarImage src={person.picture} alt="" />
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>
          {person.name}
        </li>
      ))}
    </ul>
  );
}
