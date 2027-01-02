import { List, ListItem } from "./list";

export function Example() {
  return (
    <section className="max-w-md">
      <h3 className="text-ui-sm font-(--merino-weight-medium) text-fg-muted">This week</h3>
      <List variant="plain" aria-label="This week">
        <ListItem title="Send the Q1 launch plan" description="Design team, due Monday" />
        <ListItem title="Review the Benelux price list" description="Sales team, due Wednesday" />
        <ListItem title="Close November's books" description="Finance team, due Friday" />
      </List>
    </section>
  );
}
