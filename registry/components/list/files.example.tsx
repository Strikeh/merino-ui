import { List, ListItem } from "./list";

function FileIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M4 1.5h5.5L12.5 4.5v10h-8.5z" />
      <path d="M9.5 1.5v3h3" />
    </svg>
  );
}

const files = [
  { name: "INV-0142.pdf", note: "Sent to Acme Studio · 182 KB" },
  { name: "INV-0139.pdf", note: "Paid in full · 176 KB" },
  { name: "Quote Bolt renovation.pdf", note: "Draft · 94 KB" },
];

export function Example() {
  return (
    <List aria-label="Invoices" className="max-w-xl">
      {files.map((file) => (
        <ListItem
          key={file.name}
          className="pointer-coarse:relative"
          media={<FileIcon />}
          title={
            <a
              href={`#${file.name}`}
              // The title cuts off what stands out of it, so on touch the link covers its row instead.
              className="hover:underline pointer-coarse:after:absolute pointer-coarse:after:inset-0"
            >
              {file.name}
            </a>
          }
          description={file.note}
          actions={
            <a
              href={`#${file.name}`}
              download
              className="inline-flex items-center text-ui-sm text-accent-text underline underline-offset-4 pointer-coarse:relative pointer-coarse:min-h-(--merino-hit-min)"
              aria-label={`Download ${file.name}`}
            >
              Download
            </a>
          }
        />
      ))}
    </List>
  );
}
