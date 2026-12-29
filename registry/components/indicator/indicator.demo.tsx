import { Avatar, AvatarFallback } from "../avatar/avatar";
import { Button } from "../button/button";
import { IconButton } from "../icon-button/icon-button";
import { Indicator } from "./indicator";

function BellIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 6.5a4 4 0 0 1 8 0c0 3 1.5 4.5 1.5 4.5h-11S4 9.5 4 6.5Z" />
      <path d="M6.5 13.5a1.6 1.6 0 0 0 3 0" />
    </svg>
  );
}

function InboxIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M2 9.5 3.8 3h8.4L14 9.5V13H2V9.5Z" />
      <path d="M2 9.5h3.5a2.5 2.5 0 0 0 5 0H14" />
    </svg>
  );
}

export function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Indicator count={3} label="3 unread messages" tone="danger" overlap="circle">
        <Avatar size="lg">
          <AvatarFallback>TD</AvatarFallback>
        </Avatar>
      </Indicator>
      <Indicator label="New notifications">
        <IconButton label="Notifications">
          <BellIcon />
        </IconButton>
      </Indicator>
      <Indicator count={12} label="12 unread">
        <Button>
          <InboxIcon />
          Inbox
        </Button>
      </Indicator>
      <Indicator count={240} label="240 waiting" tone="neutral" placement="bottom-end">
        <Avatar size="lg" shape="square">
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
      </Indicator>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="indicator"][data-tone="accent"] [data-kind="count"]',
  hook: "--merino-accent",
  property: "background-color",
  accent: true,
};

// Each step lands on a control the indicator describes, so its count is heard with the control's name.
export const keyboardPath = [
  { press: "Tab", expectFocus: '[aria-label="Notifications"][aria-describedby]' },
  { press: "Tab", expectFocus: '[data-slot="button"][aria-describedby]:has-text("Inbox")' },
];
