import type { ComponentProps } from "react";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, type AvatarSize } from "./avatar";

const nadia = {
  name: "Nadia Berg",
  initials: "NB",
  picture: new URL("./pictures/nadia-berg.webp", import.meta.url).href,
};
const omar = {
  name: "Omar Haddad",
  initials: "OH",
  picture: new URL("./pictures/omar-haddad.webp", import.meta.url).href,
};
const petra = {
  name: "Petra Novak",
  initials: "PN",
  picture: new URL("./pictures/petra-novak.webp", import.meta.url).href,
};
const yuki = {
  name: "Yuki Tanaka",
  initials: "YT",
  picture: new URL("./pictures/yuki-tanaka.webp", import.meta.url).href,
};
const ines = {
  name: "Ines Okafor",
  initials: "IO",
  picture: new URL("./pictures/ines-okafor.webp", import.meta.url).href,
};
const luc = {
  name: "Luc Marchand",
  initials: "LM",
  picture: new URL("./pictures/luc-marchand.webp", import.meta.url).href,
};
const sam = {
  name: "Sam Patel",
  initials: "SP",
  picture: new URL("./pictures/sam-patel.webp", import.meta.url).href,
};
const mara = {
  name: "Mara Jensen",
  initials: "MJ",
  picture: new URL("./pictures/mara-jensen.webp", import.meta.url).href,
};
const tomas = {
  name: "Tomás Rey",
  initials: "TR",
  picture: new URL("./pictures/tomas-rey.webp", import.meta.url).href,
};

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];
const round = [ines, omar, yuki, petra, nadia];
const square = [tomas, luc, sam, mara, ines];
const members = [nadia, omar, petra, yuki, ines, luc];

function Face({
  person,
  ...props
}: ComponentProps<typeof Avatar> & {
  person: { name: string; initials: string; picture: string };
}) {
  return (
    <Avatar {...props}>
      <AvatarImage src={person.picture} alt={person.name} />
      <AvatarFallback>{person.initials}</AvatarFallback>
    </Avatar>
  );
}

export function Demo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end gap-3">
        {sizes.map((size, i) => (
          <Face key={size} size={size} person={round[i]!} />
        ))}
      </div>
      <div className="flex items-end gap-3">
        {sizes.map((size, i) => (
          <Face key={size} size={size} shape="square" person={square[i]!} />
        ))}
      </div>
      <div className="flex items-center gap-4">
        <Face size="lg" status="success" statusLabel="Online" person={ines} />
        <Avatar size="lg" status="warning" statusLabel="Away">
          <AvatarFallback>KD</AvatarFallback>
        </Avatar>
        <Face size="lg" shape="square" status="danger" statusLabel="Busy" person={yuki} />
      </div>
      <AvatarGroup label="Project members" max={4}>
        {members.map((person) => (
          <Face key={person.name} person={person} />
        ))}
      </AvatarGroup>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="avatar"][data-size="md"]',
  hook: "--merino-surface-active",
  property: "background-color",
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="avatar"]:focus' }];
