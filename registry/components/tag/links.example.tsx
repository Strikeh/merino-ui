import { Tag } from "./tag";

const topics = ["Invoicing", "Expenses", "Payroll", "Tax returns"];

export function Example() {
  return (
    <article className="grid w-full max-w-sm gap-3">
      <h3 className="font-(--merino-weight-title) text-ui-base text-fg">
        Closing the books before the holidays
      </h3>
      <ul aria-label="Topics" className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li key={topic}>
            <Tag
              render={<a href={`#${topic.toLowerCase().replace(" ", "-")}`} />}
              className="hover:border-border-strong hover:bg-surface-hover pointer-coarse:h-(--merino-hit-min)"
            >
              {topic}
            </Tag>
          </li>
        ))}
      </ul>
    </article>
  );
}
