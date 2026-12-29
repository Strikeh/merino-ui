import { Button } from "../button/button";
import { Indicator } from "../indicator/indicator";
import { Badge } from "./badge";

export function Example() {
  return (
    <div className="grid justify-items-center gap-6 text-ui-base text-fg">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <span className="inline-flex items-center gap-2">
          Drafts
          <Badge size="sm" variant="outline">
            3
          </Badge>
        </span>
        <span className="inline-flex items-center gap-2">
          Spam
          <Badge tone="danger" variant="solid" size="sm">
            99+
          </Badge>
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" count={4} countTone="danger">
          Notifications
        </Button>
        <Button count={12}>Reviews</Button>
      </div>
      <Indicator count={128} label="128 unread messages" tone="danger">
        <Button>Inbox</Button>
      </Indicator>
    </div>
  );
}
