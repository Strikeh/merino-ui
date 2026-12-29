import { Icon } from "../../covers/kit";
import { Button } from "../button/button";
import { ButtonGroup } from "./button-group";

export const coverWidth = 352;

export function Cover() {
  return (
    <ButtonGroup
      aria-label="Share the page"
      className="overflow-hidden rounded-button shadow-ui-lg"
    >
      <Button size="lg">
        <Icon name="copy" />
        Copy
      </Button>
      <Button size="lg">
        <Icon name="share" />
        Share
      </Button>
      <Button size="lg">
        <Icon name="download" />
        Export
      </Button>
    </ButtonGroup>
  );
}
