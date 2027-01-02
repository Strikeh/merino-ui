import { Switch } from "./switch";

const settings = [
  { id: "mentions", title: "Mentions", note: "When someone names you.", on: true },
  { id: "replies", title: "Replies", note: "Answers in your threads.", on: true },
  { id: "digest", title: "Weekly digest", note: "A summary on Monday.", on: false },
];

export function Example() {
  return (
    <ul className="w-full max-w-md divide-y divide-hairline rounded-card border border-hairline bg-surface">
      {settings.map(({ id, title, note, on }) => (
        <li key={id} className="flex items-center justify-between gap-4 px-4 py-3">
          <span className="grid gap-0.5">
            <span id={`${id}-name`} className="text-ui-base font-medium text-fg">
              {title}
            </span>
            <span id={`${id}-note`} className="text-ui-sm text-fg-muted">
              {note}
            </span>
          </span>
          <Switch
            aria-labelledby={`${id}-name`}
            aria-describedby={`${id}-note`}
            defaultChecked={on}
          />
        </li>
      ))}
    </ul>
  );
}
