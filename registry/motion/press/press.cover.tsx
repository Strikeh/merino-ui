export const coverWidth = 256;

export function Cover() {
  return (
    <div className="relative grid h-[60px] w-[156px] place-items-center">
      <span className="absolute inset-0 rounded-[14px] border border-dashed border-accent" />
      <span className="absolute inset-[4px] rounded-[12px] border border-accent/35" />
      <span
        className="grid h-full w-full place-items-center rounded-[14px] bg-accent text-ui-lg font-medium text-accent-fg shadow-ui-xs"
        style={{ scale: 0.88 }}
      >
        Continue
      </span>
      <svg viewBox="0 0 24 24" className="absolute -right-3 -bottom-4 size-8" aria-hidden="true">
        <path
          d="M5 3.5 19 11l-6 1.6L10 18.5z"
          className="fill-fg stroke-bg"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
