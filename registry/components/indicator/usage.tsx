import { Indicator } from "./indicator";

export function InboxLink({ unread }: { unread: number }) {
  return (
    <Indicator count={unread} label={`${unread} unread`}>
      <a href="/inbox">Inbox</a>
    </Indicator>
  );
}
