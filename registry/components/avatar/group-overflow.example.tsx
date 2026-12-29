import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "./avatar";

const nadia = new URL("./pictures/nadia-berg.webp", import.meta.url).href;
const petra = new URL("./pictures/petra-novak.webp", import.meta.url).href;
const yuki = new URL("./pictures/yuki-tanaka.webp", import.meta.url).href;
const ines = new URL("./pictures/ines-okafor.webp", import.meta.url).href;
const luc = new URL("./pictures/luc-marchand.webp", import.meta.url).href;

const team = [
  { name: "Nadia Berg", initials: "NB", picture: nadia },
  { name: "Kai Dahl", initials: "KD" },
  { name: "Petra Novak", initials: "PN", picture: petra },
  { name: "Yuki Tanaka", initials: "YT", picture: yuki },
  { name: "Ines Okafor", initials: "IO", picture: ines },
  { name: "Luc Marchand", initials: "LM", picture: luc },
];

export function Example() {
  return (
    <AvatarGroup label="Design team, 6 people" max={3} size="sm">
      {team.map((person) => (
        <Avatar key={person.name} size="sm">
          {person.picture ? <AvatarImage src={person.picture} alt={person.name} /> : null}
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  );
}
