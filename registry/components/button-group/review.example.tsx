import { Button } from "../button/button";
import { ButtonGroup } from "./button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="Review decision">
      <Button variant="ghost">Request changes</Button>
      <Button variant="primary">Approve</Button>
    </ButtonGroup>
  );
}
