import { List, ListItem } from "./list";

const pages = [
  { name: "Profile", note: "Your name, photo and language" },
  { name: "Notifications", note: "What we email you about" },
  { name: "Billing", note: "Plan, invoices and payment method" },
];

export function Example() {
  return (
    <nav aria-label="Account settings" className="w-full max-w-md">
      <List>
        {pages.map((page) => (
          <ListItem
            key={page.name}
            className="relative hover:bg-surface-hover"
            title={
              // The link's after layer covers the row, so the whole row opens the page.
              <a href={`#${page.name.toLowerCase()}`} className="after:absolute after:inset-0">
                {page.name}
              </a>
            }
            description={page.note}
            actions={
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4 text-fg-muted [[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 4 4 4-4 4" />
              </svg>
            }
          />
        ))}
      </List>
    </nav>
  );
}
