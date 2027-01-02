"use client";

import { cn } from "@merino-ui/core";
import { chip, Icon } from "./beam.play";
import { distances, pathData, ring, route, type BeamBox, type BeamVector } from "./beam-model";

/* The tile's picture, drawn with the component's own geometry and stopped where the light is halfway
   round the assistant. */

const box = (left: number, top: number, width: number, height: number): BeamBox => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  radius: 10,
});

const sources = [
  { id: "files", label: "Files", at: box(0, 0, 96, 48) },
  { id: "notes", label: "Notes", at: box(0, 68, 96, 48) },
  { id: "code", label: "Code", at: box(0, 136, 96, 48) },
] as const;
const assistant = box(150, 60, 132, 64);
const you = box(344, 68, 80, 48);

const lines = [
  ...sources.map((source) => route(source.at, assistant, "curved", false)!),
  route(assistant, you, "curved", false)!,
];

/** The light's tail, fading over strokes laid on one another as it does in the component. */
function Tail({ along, length }: { along: BeamVector[]; length: number }) {
  const total = distances(along).at(-1)!;
  return Array.from({ length: 18 }, (_, i) => {
    const tail = Math.min(total, length * (1 - i / 18) ** 1.25);
    return (
      <path
        key={i}
        d={pathData(along)}
        strokeWidth={1.4 + (1.3 * i) / 18}
        strokeOpacity="0.2"
        strokeDasharray={`${tail} ${total + 20}`}
        strokeDashoffset={tail - total}
      />
    );
  });
}

export const coverWidth = 456;

export function Cover() {
  const round = ring(assistant);
  const entry = round.near(lines[1]!.end);
  const place = (at: BeamBox) => ({
    left: at.left,
    top: at.top,
    width: at.right - at.left,
    height: at.bottom - at.top,
  });
  return (
    <div className="relative h-[184px] w-[424px]">
      {sources.map((source) => (
        <div
          key={source.id}
          className={cn(chip, "absolute justify-center gap-2 px-2")}
          style={place(source.at)}
        >
          <Icon name={source.id} />
          {source.label}
        </div>
      ))}
      <div className={cn(chip, "absolute justify-center gap-2.5")} style={place(assistant)}>
        <Icon name="assistant" className="size-6" />
        Assistant
      </div>
      <div className={cn(chip, "absolute justify-center gap-2 px-2")} style={place(you)}>
        <Icon name="you" />
        You
      </div>
      <svg aria-hidden="true" viewBox="0 0 424 184" className="absolute inset-0 size-full">
        <g className="fill-none stroke-border-strong stroke-[1.5px]">
          {lines.map((line, i) => (
            <path key={i} d={pathData(line.points)} />
          ))}
        </g>
        <g className="fill-none stroke-track-on">
          {([1, -1] as const).map((way) => (
            <Tail key={way} along={round.walk(entry, round.length * 0.3, way)} length={110} />
          ))}
        </g>
      </svg>
    </div>
  );
}
