import { useState, type Dispatch, type SetStateAction } from "react";
import "./list-enter-leave.css";
import { useLeaving } from "./list-enter-leave";

const trigger =
  "inline-flex h-8 items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-sm text-fg pointer-coarse:min-h-(--merino-hit-min)";

interface Row {
  id: number;
  label: string;
  leaving: boolean;
}

function TaskRow({ row, setRows }: { row: Row; setRows: Dispatch<SetStateAction<Row[]>> }) {
  const ref = useLeaving<HTMLLIElement>(row.leaving, () =>
    setRows((current) => current.filter((r) => r.id !== row.id)),
  );
  return (
    <li
      ref={ref}
      data-merino-list-item
      data-merino-list-still={row.id <= MOST_TASKS ? "" : undefined}
      data-demo-subject
      data-state={row.leaving ? "leaving" : undefined}
      inert={row.leaving}
    >
      <div>
        <div className="flex items-center justify-between gap-2 py-1 text-ui-sm text-fg">
          {row.label}
          <button
            type="button"
            aria-label={"Remove " + row.label}
            className={trigger}
            onClick={() =>
              setRows((current) =>
                current.map((r) => (r.id === row.id ? { ...r, leaving: true } : r)),
              )
            }
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

/** The oldest task leaves as a new one enters, so pressing again and again never outgrows a preview. */
const MOST_TASKS = 2;

export function Demo() {
  const [rows, setRows] = useState<Row[]>([
    { id: 1, label: "Water the plants", leaving: false },
    { id: 2, label: "Send the invoice", leaving: false },
  ]);
  const [next, setNext] = useState(3);
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <button
        type="button"
        data-demo-trigger
        className={trigger}
        onClick={() => {
          setRows((current) => {
            const staying = current.filter((row) => !row.leaving);
            const oldest = staying.length < MOST_TASKS ? undefined : staying[0]?.id;
            return [
              ...current.map((row) => (row.id === oldest ? { ...row, leaving: true } : row)),
              { id: next, label: "Task " + next, leaving: false },
            ];
          });
          setNext((n) => n + 1);
        }}
      >
        Add task
      </button>
      <ul aria-label="Tasks" className="flex flex-col">
        {rows.map((row) => (
          <TaskRow key={row.id} row={row} setRows={setRows} />
        ))}
      </ul>
    </div>
  );
}
