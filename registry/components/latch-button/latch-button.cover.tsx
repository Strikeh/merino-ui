import { Panel } from "../../covers/kit";
import { LatchButton } from "./latch-button";

export const coverWidth = 300;

const save = () => Promise.resolve();

export function Cover() {
  return (
    <Panel className="flex flex-col gap-3">
      {[
        { name: "Noor Haddad", following: true },
        { name: "Tom Wells", following: false },
      ].map((person) => (
        <div key={person.name} className="flex items-center justify-between gap-4">
          <span className="font-medium">{person.name}</span>
          <LatchButton
            className="min-w-30"
            subject={person.name}
            pressedLabel="Following"
            releaseLabel="Unfollow"
            defaultPressed={person.following}
            onAction={save}
          >
            Follow
          </LatchButton>
        </div>
      ))}
    </Panel>
  );
}
