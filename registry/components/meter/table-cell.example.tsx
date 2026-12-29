import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../table/table";
import { Meter } from "./meter";

const teams = [
  { name: "Design", used: 8.6 },
  { name: "Sales", used: 3.1 },
  { name: "Finance", used: 1.4 },
];

export function Example() {
  return (
    <Table aria-label="Storage by team" className="max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead>Team</TableHead>
          <TableHead className="w-3/5">Storage used</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {teams.map((team) => (
          <TableRow key={team.name}>
            <TableCell>{team.name}</TableCell>
            <TableCell>
              <Meter
                aria-label={`Storage used by ${team.name}`}
                size="sm"
                value={team.used}
                max={10}
                valueText={`${team.used} of 10 GB`}
                tone={team.used >= 8 ? "warning" : "accent"}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
