import { TooltipProvider } from "../tooltip/tooltip";
import { IconButton } from "./icon-button";

const join = "round";
const stroke = {
  "aria-hidden": true,
  viewBox: "0 0 16 16",
  className: "size-4",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: join,
} as const;

const PencilIcon = () => (
  <svg {...stroke}>
    <path d="m10.5 2.5 3 3L5 14H2v-3l8.5-8.5Z" />
  </svg>
);
const TrashIcon = () => (
  <svg {...stroke}>
    <path d="M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.5 9h6l.5-9" />
  </svg>
);
const ShareIcon = () => (
  <svg {...stroke}>
    <path d="M8 10V2.5M5 5.5l3-3 3 3M3 9v4.5h10V9" />
  </svg>
);
const SearchIcon = () => (
  <svg {...stroke}>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" />
  </svg>
);

export function Demo() {
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <IconButton label="Edit page" shortcut="E">
            <PencilIcon />
          </IconButton>
          <IconButton label="Share" variant="secondary">
            <ShareIcon />
          </IconButton>
          <IconButton label="Search" variant="soft" shortcut="Mod K">
            <SearchIcon />
          </IconButton>
          <IconButton label="Delete page" variant="destructive">
            <TrashIcon />
          </IconButton>
          <IconButton label="Delete page" tooltip={false} disabled>
            <TrashIcon />
          </IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(["sm", "md", "lg"] as const).map((size) => (
            <IconButton key={size} label={`Share (${size})`} size={size} variant="secondary">
              <ShareIcon />
            </IconButton>
          ))}
        </div>
        <p className="text-ui-sm text-fg-muted">Hover or focus an icon to see its name.</p>
      </div>
    </TooltipProvider>
  );
}

export const themeProbe = {
  selector: '[data-slot="icon-button"][data-variant="ghost"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="icon-button"][data-variant="ghost"]' },
  { press: "Tab", expectFocus: '[data-slot="icon-button"][data-variant="secondary"]' },
];
