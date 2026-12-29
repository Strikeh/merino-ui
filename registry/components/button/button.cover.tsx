import { Button } from "./button";

export const coverWidth = 280;

export function Cover() {
  return (
    <div className="flex gap-2.5">
      <Button size="lg">Preview</Button>
      <Button size="lg" variant="primary">
        Publish site
      </Button>
    </div>
  );
}
