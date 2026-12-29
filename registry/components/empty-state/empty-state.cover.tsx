import { Icon, Panel } from "../../covers/kit";
import { Button } from "../button/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "./empty-state";

export const coverWidth = 448;

export function Cover() {
  return (
    <Panel className="w-[324px] p-0">
      <EmptyState size="sm" className="border-0 bg-transparent">
        <EmptyStateIcon>
          <Icon name="inbox" />
        </EmptyStateIcon>
        <EmptyStateTitle>No messages yet</EmptyStateTitle>
        <EmptyStateDescription>Replies from clients land here.</EmptyStateDescription>
        <EmptyStateActions>
          <Button variant="primary" size="sm">
            Write one
          </Button>
        </EmptyStateActions>
      </EmptyState>
    </Panel>
  );
}
