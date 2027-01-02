import { Button } from "../button/button";
import { Backdrop, BackdropPanel } from "./backdrop";

export function Welcome({ picture }: { picture: string }) {
  return (
    <Backdrop src={picture}>
      <BackdropPanel>
        <h2>Welcome back</h2>
        <Button variant="primary">Continue</Button>
      </BackdropPanel>
    </Backdrop>
  );
}
