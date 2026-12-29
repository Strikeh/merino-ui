import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

const people = [
  { name: "Amélie Dubois", role: "Designer", city: "Lyon" },
  { name: "Tomas Berg", role: "Engineer", city: "Gothenburg" },
  { name: "Priya Raman", role: "Product manager", city: "Pune" },
];

export function Example() {
  return (
    <div className="grid max-w-2xl gap-8">
      {(["compact", "comfortable"] as const).map((density) => (
        <Table key={density} aria-label={`Team, ${density} rows`} density={density}>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>City</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow key={person.name}>
                <TableCell>{person.name}</TableCell>
                <TableCell>{person.role}</TableCell>
                <TableCell>{person.city}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  );
}
