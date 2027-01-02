import { Indicator } from "./indicator";

const queues = [
  { name: "To review", count: 4 },
  { name: "Overdue", count: 128 },
  { name: "Done", count: 0 },
];

export function Example() {
  return (
    <ul className="flex flex-wrap items-center gap-6">
      {queues.map((queue) => (
        <li key={queue.name}>
          <Indicator
            count={queue.count}
            label={`${queue.count} invoices`}
            tone={queue.name === "Overdue" ? "danger" : "accent"}
          >
            <a
              href={`#${queue.name.toLowerCase().replace(" ", "-")}`}
              className="inline-flex h-9 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)"
            >
              {queue.name}
            </a>
          </Indicator>
        </li>
      ))}
    </ul>
  );
}
