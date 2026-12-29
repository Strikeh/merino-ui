import { Button } from "./button";

export function Example() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2 sm:flex-row sm:justify-end">
      <Button className="w-full sm:w-auto">Keep editing</Button>
      <Button variant="primary" className="w-full sm:w-auto">
        Publish article
      </Button>
    </div>
  );
}
