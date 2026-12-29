import { List, ListItem } from "./list";

export function Files() {
  return (
    <List aria-label="Files">
      <ListItem title="INV-0142.pdf" description="Sent to Acme Studio on 9 Dec" />
      <ListItem title="INV-0139.pdf" description="Paid on 2 Dec" />
    </List>
  );
}
