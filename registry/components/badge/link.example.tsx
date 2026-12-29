import { Badge } from "./badge";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge render={<a href="#v2-4" />} tone="accent" variant="outline">
        Version 2.4
      </Badge>
      <Badge render={<a href="#roadmap" />} tone="info">
        Roadmap
      </Badge>
    </div>
  );
}
