/**
 * An accent's swatch: a disc in the accent's own fill with a soft highlight. The playground's picker
 * and the docs site's both draw it, so the two show a preset the same way.
 */
export function AccentSwatch({ accent, className }: { accent: string; className?: string }) {
  return (
    <svg data-accent={accent} viewBox="0 0 28 28" aria-hidden="true" className={className}>
      <circle
        cx={14}
        cy={14}
        r={13}
        fill="var(--merino-accent)"
        stroke="color-mix(in oklab, var(--merino-fg) 14%, transparent)"
      />
      <circle cx={10} cy={9.5} r={4} fill="var(--merino-bg)" opacity={0.3} />
    </svg>
  );
}
