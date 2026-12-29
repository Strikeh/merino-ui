import { ScrollArea } from "./scroll-area";

const quarters = ["Q1", "Q2", "Q3", "Q4"];
const regions = ["Flanders", "Wallonia", "Brussels", "Luxembourg", "Limburg", "Namur"];

export function Example() {
  return (
    <ScrollArea
      orientation="both"
      aria-label="Sales by region and quarter"
      className="h-36 w-72 rounded-card border border-border"
    >
      <table className="w-[40rem] text-ui-sm">
        <thead>
          <tr>
            <th className="px-3 py-2 text-start">Region</th>
            {quarters.map((quarter) => (
              <th key={quarter} className="px-3 py-2 text-end">
                {quarter}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {regions.map((region, row) => (
            <tr key={region}>
              <td className="px-3 py-2">{region}</td>
              {quarters.map((quarter, column) => (
                <td key={quarter} className="px-3 py-2 text-end tabular-nums">
                  {(row + 3) * (column + 4) * 1200}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}
