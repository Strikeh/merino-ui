import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../table/table";
import { StatusDot, type StatusDotTone } from "./status-dot";

const runs: Array<{ job: string; state: string; tone: StatusDotTone; when: string }> = [
  { job: "Nightly backup", state: "Succeeded", tone: "success", when: "03:00" },
  { job: "Bank import", state: "Failed", tone: "danger", when: "06:15" },
  { job: "Reminder emails", state: "Scheduled", tone: "neutral", when: "17:00" },
];

export function Example() {
  return (
    <Table aria-label="Today's jobs" className="max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead>Job</TableHead>
          <TableHead>State</TableHead>
          <TableHead align="end">Time</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {runs.map((run) => (
          <TableRow key={run.job}>
            <TableCell>{run.job}</TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                {/* The word beside it says the state, so the dot is hidden from screen readers. */}
                <StatusDot tone={run.tone} label={run.state} aria-hidden="true" />
                {run.state}
              </span>
            </TableCell>
            <TableCell numeric>{run.when}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
