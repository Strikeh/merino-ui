import { Avatar, AvatarFallback } from "../avatar/avatar";
import { Indicator } from "./indicator";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Indicator count={3} label="3 unread messages" tone="danger" overlap="circle">
        <Avatar size="lg">
          <AvatarFallback>TD</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator label="Online" tone="success" placement="bottom-end" overlap="circle">
        <Avatar size="lg">
          <AvatarFallback>IO</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator count={240} label="240 waiting" tone="neutral" placement="bottom-end">
        <Avatar size="lg" shape="square">
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator count={12} label="12 new" placement="top-start">
        <Avatar size="lg" shape="square">
          <AvatarFallback>LM</AvatarFallback>
        </Avatar>
      </Indicator>
    </div>
  );
}
