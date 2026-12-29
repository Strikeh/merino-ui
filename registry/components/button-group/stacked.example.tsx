import { Button } from "../button/button";
import { ButtonGroup } from "./button-group";

export function Example() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Zoom" orientation="vertical">
        <Button>Zoom in</Button>
        <Button>Zoom out</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Share" attached={false}>
        <Button>Copy link</Button>
        <Button variant="primary">Publish</Button>
      </ButtonGroup>
    </div>
  );
}
