import { Panel } from "../../covers/kit";
import { Button } from "../button/button";
import { Separator } from "./separator";

export const coverWidth = 352;

export function Cover() {
  return (
    <Panel className="grid w-[264px] gap-3">
      <Button>Continue with Google</Button>
      <Separator label="or" />
      <Button variant="primary">Continue with email</Button>
    </Panel>
  );
}
