import { Trail } from "../../covers/kit";

const mara = new URL("../../components/avatar/pictures/mara-jensen.webp", import.meta.url).href;
const tomas = new URL("../../components/avatar/pictures/tomas-rey.webp", import.meta.url).href;
const nadia = new URL("../../components/avatar/pictures/nadia-berg.webp", import.meta.url).href;

function Row({ place, name, picture }: { place: number; name: string; picture: string }) {
  return (
    <div className="relative z-10 flex h-11 w-[250px] items-center gap-3 rounded-[11px] border border-hairline bg-surface-raised px-3 font-medium shadow-ui-lg">
      <span className="w-3 text-fg-muted tabular-nums">{place}</span>
      <img src={picture} alt="" className="size-6 rounded-full" />
      {name}
    </div>
  );
}

export const drawingPart = '[class~="gap-2.5"] > div:nth-child(2)';

export function Cover() {
  return (
    <div className="grid gap-2.5">
      <Trail
        className="justify-items-start"
        at={[{ translate: "14px 107px" }, { translate: "26px 54px" }, {}]}
      >
        <Row place={1} name="Nadia Berg" picture={nadia} />
      </Trail>
      <Row place={2} name="Mara Jensen" picture={mara} />
      <Row place={3} name="Tomás Rey" picture={tomas} />
    </div>
  );
}
