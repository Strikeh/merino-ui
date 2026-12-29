import { Button } from "../button/button";
import { ButtonGroup, ButtonGroupText } from "./button-group";

export function Demo() {
  return (
    <div className="flex flex-col items-start gap-6">
      <ButtonGroup aria-label="Time range">
        <Button>Day</Button>
        <Button>Week</Button>
        <Button>Month</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Page size">
        <ButtonGroupText>Rows per page</ButtonGroupText>
        <Button>25</Button>
        <Button>50</Button>
        <Button>100</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Review decision">
        <Button variant="ghost">Request changes</Button>
        <Button variant="primary">Approve</Button>
      </ButtonGroup>
      <div className="flex flex-wrap items-start gap-6">
        <ButtonGroup aria-label="Zoom" orientation="vertical">
          <Button>Zoom in</Button>
          <Button>Zoom out</Button>
          <Button>Reset</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Export" attached={false}>
          <Button>Copy link</Button>
          <Button variant="primary">Publish</Button>
        </ButtonGroup>
      </div>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="button-group"][data-attached]',
  hook: "--merino-button-secondary-bg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="button-group"] [data-slot="button"]' },
  { press: "Tab", expectFocus: '[data-slot="button-group"] [data-slot="button"]:nth-of-type(2)' },
];
