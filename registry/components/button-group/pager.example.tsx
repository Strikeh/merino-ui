import { Button } from "../button/button";
import { ButtonGroup, ButtonGroupText } from "./button-group";

export function Example() {
  return (
    <ButtonGroup aria-label="Pagination">
      <Button>Previous</Button>
      <ButtonGroupText>Page 3 of 12</ButtonGroupText>
      <Button>Next</Button>
    </ButtonGroup>
  );
}
