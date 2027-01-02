"use client";

import { Avatar, AvatarFallback } from "../avatar/avatar";
import { Beam, BeamPoint } from "./beam";

const team = [
  { id: "mira", name: "Mira Desai", initials: "MD", job: "Writes" },
  { id: "jonas", name: "Jonas Berg", initials: "JB", job: "Reviews" },
  { id: "aisha", name: "Aisha Khan", initials: "AK", job: "Publishes" },
];

export function Example() {
  return (
    <Beam
      label="Mira writes, Jonas reviews and Aisha publishes"
      links={[
        { from: "mira", to: "jonas" },
        { from: "jonas", to: "aisha" },
      ]}
      className="w-full max-w-sm"
    >
      <div className="flex items-start justify-between">
        {team.map((person) => (
          <div key={person.id} className="flex flex-col items-center gap-2 text-center">
            <BeamPoint id={person.id} label={person.name} className="flex rounded-full">
              <Avatar size="xl">
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
            </BeamPoint>
            <span className="text-ui-sm font-medium text-fg">{person.job}</span>
          </div>
        ))}
      </div>
    </Beam>
  );
}
