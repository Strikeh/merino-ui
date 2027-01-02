import { ScrollArea } from "./scroll-area";

const racks = [
  { name: "A", hue: "meadow", x: 56 },
  { name: "B", hue: "meadow", x: 128 },
  { name: "C", hue: "cobalt", x: 200 },
  { name: "D", hue: "cobalt", x: 272 },
  { name: "E", hue: "iris", x: 344 },
  { name: "F", hue: "iris", x: 416 },
] as const;

const rooms = [
  { name: "Cold room", detail: "4 °C", hue: "azure", x: 512, y: 56, width: 200, height: 104 },
  { name: "Packing", detail: "3 tables", hue: "ember", x: 512, y: 184, width: 200, height: 104 },
  { name: "Returns", detail: "18 boxes", hue: "rose", x: 512, y: 336, width: 200, height: 92 },
  { name: "Loading", detail: "Docks 1 to 4", hue: "jade", x: 56, y: 336, width: 404, height: 92 },
] as const;

const picks = [
  { x: 114, y: 116 },
  { x: 258, y: 212 },
  { x: 330, y: 148 },
  { x: 474, y: 244 },
] as const;

/** A drawing wider and taller than its box, moved about with two fingers, the wheel or either thumb. */
export function Example() {
  return (
    <ScrollArea
      orientation="both"
      aria-label="Warehouse plan"
      className="h-72 w-full max-w-md rounded-card border border-hairline bg-surface"
    >
      <svg
        role="img"
        aria-label="Racks A to F, the cold room, packing, returns and loading, with one order's route past four racks"
        width="768"
        height="480"
        viewBox="0 0 768 480"
        className="block max-w-none text-ui-xs"
      >
        <rect
          x="24.5"
          y="16.5"
          width="719"
          height="439"
          rx="12"
          className="fill-surface-sunken stroke-border-strong"
        />
        {racks.map(({ name, hue, x }) => (
          <g key={name} data-accent={hue}>
            <text x={x + 22} y="46" textAnchor="middle" className="fill-fg font-semibold">
              {name}
            </text>
            {[56, 104, 152, 200, 248].map((y) => (
              <rect
                key={y}
                x={x + 0.5}
                y={y + 0.5}
                width="43"
                height="39"
                rx="5"
                className="fill-accent-subtle stroke-accent-border"
              />
            ))}
          </g>
        ))}
        {rooms.map(({ name, detail, hue, x, y, width, height }) => (
          <g key={name} data-accent={hue}>
            <rect
              x={x + 0.5}
              y={y + 0.5}
              width={width - 1}
              height={height - 1}
              rx="8"
              className="fill-accent-subtle stroke-accent-border"
            />
            <text x={x + 16} y={y + 28} className="fill-accent-text text-ui-sm font-semibold">
              {name}
            </text>
            <text x={x + 16} y={y + 46} className="fill-fg-muted text-ui-xs">
              {detail}
            </text>
          </g>
        ))}
        {[104, 204, 304, 404].map((x) => (
          <path key={x} d={`M${x - 24} 455.5h48`} className="stroke-fg stroke-4" />
        ))}
        <path
          d="M258 336V312H114V116M258 312V212M330 312V148M258 312H474V244M474 312H486V236H512"
          className="fill-none stroke-fg stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
        />
        {picks.map(({ x, y }, index) => (
          <g key={x}>
            <circle cx={x} cy={y} r="10" className="fill-fg" />
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              className="fill-fg-inverse font-semibold tabular-nums"
            >
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
    </ScrollArea>
  );
}
