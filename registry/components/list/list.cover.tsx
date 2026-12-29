import { Icon } from "../../covers/kit";
import { Badge } from "../badge/badge";
import { List, ListItem } from "./list";

export const coverWidth = 400;

export function Cover() {
  return (
    <List aria-label="Invoices" className="w-[324px] shadow-ui-lg">
      <ListItem
        media={<Icon name="file" />}
        title="INV-0142"
        description="Acme Studio"
        actions={<Badge tone="success">Paid</Badge>}
      />
      <ListItem
        media={<Icon name="file" />}
        title="INV-0141"
        description="Lumen Works"
        actions={<Badge>Sent</Badge>}
      />
      <ListItem
        media={<Icon name="file" />}
        title="INV-0140"
        description="Fieldwork"
        actions={<Badge tone="warning">Due</Badge>}
      />
    </List>
  );
}
