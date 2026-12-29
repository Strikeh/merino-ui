import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "./avatar";

const people = [
  ["Nadia Berg", "NB", new URL("./pictures/nadia-berg.webp", import.meta.url).href],
  ["Omar Haddad", "OH", new URL("./pictures/omar-haddad.webp", import.meta.url).href],
  ["Petra Novak", "PN", new URL("./pictures/petra-novak.webp", import.meta.url).href],
  ["Yuki Tanaka", "YT", new URL("./pictures/yuki-tanaka.webp", import.meta.url).href],
  ["Ines Okafor", "IO", new URL("./pictures/ines-okafor.webp", import.meta.url).href],
  ["Luc Marchand", "LM", new URL("./pictures/luc-marchand.webp", import.meta.url).href],
  ["Sam Patel", "SP", new URL("./pictures/sam-patel.webp", import.meta.url).href],
].map(([name, initials, picture]) => ({ name: name!, initials, picture }));

export function Cover() {
  return (
    <AvatarGroup label="Project members" max={4} size="xl">
      {people.map((person) => (
        <Avatar key={person.name} size="xl">
          <AvatarImage src={person.picture} alt={person.name} />
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  );
}
