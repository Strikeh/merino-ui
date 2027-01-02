import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Backdrop, BackdropPanel } from "./backdrop";

const evening = new URL("./pictures/evening.webp", import.meta.url).href;

export function Demo() {
  return (
    <Backdrop src={evening} className="max-w-3xl">
      <BackdropPanel>
        <div>
          <h3 className="text-ui-lg leading-ui-title font-(--merino-weight-title)">
            Cabin by the lake
          </h3>
          <p className="text-ui-base leading-ui-body text-fg-muted">
            Friday to Sunday, two guests.
          </p>
        </div>
        <Switch label="Add breakfast" description="Bread and eggs at the door at eight." />
        <Button variant="primary">Reserve two nights</Button>
        <Button>Change dates</Button>
      </BackdropPanel>
    </Backdrop>
  );
}

export const themeProbe = {
  selector: '[data-slot="backdrop"]',
  hook: "--merino-backdrop-ground",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="switch"]' },
  { press: "Tab", expectFocus: 'button[data-slot="button"]:focus' },
  { press: "Tab", expectFocus: 'button[data-slot="button"]:focus' },
];
