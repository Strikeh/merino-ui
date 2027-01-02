import { Indicator } from "./indicator";

export function Example() {
  return (
    <div className="flex items-center gap-6">
      <Indicator label="New replies">
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
        >
          Comments
        </button>
      </Indicator>
      <Indicator label="Online" tone="success" placement="bottom-end" overlap="circle">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-surface-active text-ui-sm font-(--merino-weight-medium) text-fg">
          AV
        </span>
      </Indicator>
    </div>
  );
}
