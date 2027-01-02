import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";

export function Example() {
  return (
    <Popover modal>
      <PopoverTrigger className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
        Discard draft
      </PopoverTrigger>
      <PopoverContent size="sm" align="start">
        <PopoverTitle>Discard this draft?</PopoverTitle>
        <PopoverDescription>
          Your 3 unsaved edits to the Q3 plan will be lost. Focus stays inside until you choose.
        </PopoverDescription>
        <div className="flex justify-end gap-2">
          <PopoverClose className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
            Keep editing
          </PopoverClose>
          <PopoverClose className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)">
            Discard
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
