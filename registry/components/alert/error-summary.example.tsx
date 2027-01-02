import { Alert, AlertDescription, AlertTitle } from "./alert";

const fields = [
  {
    id: "client-email",
    label: "Client email",
    value: "",
    problem: "Enter the client's email address",
  },
  {
    id: "due-date",
    label: "Due date",
    value: "1 March",
    problem: "Choose a due date after the invoice date",
  },
];

export function Example() {
  return (
    <div className="grid max-w-xl gap-4">
      <Alert tone="danger">
        <AlertTitle>Fix 2 fields to send the invoice</AlertTitle>
        <AlertDescription>
          <ul className="grid list-disc gap-1 ps-4">
            {fields.map((field) => (
              <li key={field.id}>
                <a
                  href={`#${field.id}`}
                  className="underline decoration-current/40 underline-offset-2 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
                >
                  {field.problem}
                </a>
              </li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.id} className="grid gap-1 text-ui-sm font-medium text-fg">
            {field.label}
            <input
              id={field.id}
              defaultValue={field.value}
              aria-invalid="true"
              className="h-(--merino-control-h-md) w-full rounded-control border border-(--merino-danger-mark,var(--merino-danger)) bg-(--merino-field-bg) px-3 text-ui-base font-normal text-fg outline-none focus-visible:shadow-(--merino-focus-ring) pointer-coarse:min-h-(--merino-hit-min)"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
