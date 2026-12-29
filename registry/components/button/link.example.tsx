import { Button } from "./button";

export function Example() {
  return (
    <Button variant="secondary" render={<a href="/docs/installation" />}>
      Read the installation guide
    </Button>
  );
}
