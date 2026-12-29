/** A colour as a plain round swatch, filled with the accent its `data-accent` or `style` gives it. */
export function Swatch({
  accent,
  className,
  style,
}: {
  accent: string;
  className?: string;
  /** Custom properties for a colour with no accent of its own. */
  style?: Record<`--${string}`, string>;
}) {
  return (
    <svg
      data-accent={accent}
      viewBox="0 0 28 28"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <circle
        cx={14}
        cy={14}
        r={13}
        fill="var(--merino-accent)"
        stroke="color-mix(in oklab, var(--merino-fg) 14%, transparent)"
      />
    </svg>
  );
}
