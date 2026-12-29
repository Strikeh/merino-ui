import { Lines, Panel } from "../../covers/kit";

const mara = new URL("../../components/avatar/pictures/mara-jensen.webp", import.meta.url).href;
const tomas = new URL("../../components/avatar/pictures/tomas-rey.webp", import.meta.url).href;
const nadia = new URL("../../components/avatar/pictures/nadia-berg.webp", import.meta.url).href;

const people = [
  { name: "Mara Jensen", role: "Design lead", picture: mara },
  { name: "Tomás Rey", role: "Research", picture: tomas },
  { name: "Nadia Berg", role: "Growth", picture: nadia },
];

/** How much of each row has arrived: the first is there, the second halfway, the third still waits. */
const arrived = [1, 0.5, 0];

export function Cover() {
  return (
    <Panel className="grid w-[260px] gap-3.5">
      {people.map(({ name, role, picture }, n) => (
        <div key={name} className="grid *:col-start-1 *:row-start-1">
          <div className="flex items-center gap-3" style={{ opacity: 1 - arrived[n]! }}>
            <span className="size-9 rounded-full bg-surface-active" />
            <Lines className="grow gap-2" widths={["58%", "38%"]} />
          </div>
          <div className="flex items-center gap-3" style={{ opacity: arrived[n] }}>
            <img src={picture} alt="" className="size-9 rounded-full" />
            <div>
              <p className="font-semibold">{name}</p>
              <p className="text-ui-sm text-fg-muted">{role}</p>
            </div>
          </div>
        </div>
      ))}
    </Panel>
  );
}
