import { Lines, Panel } from "../../covers/kit";
import { PhotoCropper } from "./photo-cropper";

const PHOTO = new URL("./pictures/harbour.webp", import.meta.url).href;

export const coverWidth = 720;
export const drawingPart = "[data-mark]";

export function Cover() {
  return (
    /* A lower stage than the component's own, so the whole of it fits the picture. */
    <Panel className="w-[340px] [&_[data-slot=photo-cropper-stage]]:h-56">
      <PhotoCropper
        src={PHOTO}
        // Level and framed, so the small picture reads as what the cropper gives.
        defaultCrop={{ x: 1320, y: 330, width: 640, height: 640, turn: -13.2 }}
      />
    </Panel>
  );
}

export function Drawing() {
  return (
    <Panel className="grid w-[340px] justify-items-center gap-4">
      <div className="grid h-56 w-full place-items-center rounded-[10px] bg-surface-active">
        <div data-mark className="size-[196px] rounded-full border-2 border-fg bg-surface-raised" />
      </div>
      <Lines className="w-52" widths={["100%"]} bar="h-1.5" />
      <div className="flex h-5 items-end gap-[7px]">
        {Array.from({ length: 25 }, (_, tick) => (
          <div key={tick} className={`w-px bg-fg-muted ${tick % 5 === 0 ? "h-4" : "h-2"}`} />
        ))}
      </div>
    </Panel>
  );
}
