import { Icon } from "../../covers/kit";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { Indicator } from "./indicator";

const nadia = new URL("../../components/avatar/pictures/nadia-berg.webp", import.meta.url).href;

export const coverWidth = 248;

export function Cover() {
  return (
    <div className="flex items-center gap-6">
      <Indicator count={3} label="3 unread">
        <Button size="lg">
          <Icon name="bell" />
          Inbox
        </Button>
      </Indicator>
      <Indicator tone="success" label="Online" placement="bottom-end" overlap="circle">
        <Avatar size="lg">
          <AvatarImage src={nadia} alt="Nadia Berg" />
          <AvatarFallback>NB</AvatarFallback>
        </Avatar>
      </Indicator>
    </div>
  );
}
