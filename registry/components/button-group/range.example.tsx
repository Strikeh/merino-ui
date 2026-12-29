import { Button } from "../button/button";
import { ButtonGroup } from "./button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="Time range">
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  );
}
