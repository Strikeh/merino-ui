import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

export function Mention() {
  return (
    <p className="text-ui-base text-fg">
      Reviewed by{" "}
      <HoverCard>
        <HoverCardTrigger href="/people/mara-lindqvist" className="underline underline-offset-2">
          Mara Lindqvist
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-(--merino-weight-medium)">Mara Lindqvist</p>
          <p className="text-ui-sm text-fg-muted">Design lead · Ghent · joined 2021</p>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}
