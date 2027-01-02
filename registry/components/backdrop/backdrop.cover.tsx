import { Backdrop, BackdropPanel } from "./backdrop";

export const coverWidth = 448;

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

export function Cover() {
  return (
    <Backdrop src={evening} className="w-[320px] shadow-ui-lg [--merino-backdrop-height:13rem]">
      <BackdropPanel className="max-w-56 gap-1">
        <p className="text-ui-lg leading-ui-title font-(--merino-weight-title)">
          Cabin by the lake
        </p>
        <p className="text-ui-sm text-fg-muted">Friday to Sunday.</p>
      </BackdropPanel>
    </Backdrop>
  );
}
