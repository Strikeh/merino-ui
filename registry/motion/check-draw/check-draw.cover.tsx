export const coverWidth = 280;

export function Cover() {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className="size-28" fill="none">
      <circle cx="48" cy="48" r="44" className="fill-success-dim" />
      <circle cx="48" cy="48" r="44" className="stroke-success" strokeWidth="2" opacity=".35" />
      <g strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" className="stroke-success">
        <path d="m30 50 13 13 24-28" opacity=".22" />
        <path d="m30 50 13 13 15-17.5" />
      </g>
    </svg>
  );
}
