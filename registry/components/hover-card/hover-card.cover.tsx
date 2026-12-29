import { Avatar, AvatarFallback, AvatarImage } from "../avatar/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

const mara = new URL("../../components/avatar/pictures/mara-jensen.webp", import.meta.url).href;

export const coverWidth = 336;

export function Cover() {
  return (
    <div className="me-[60px] self-start pt-12">
      <HoverCard defaultOpen>
        <HoverCardTrigger
          href="#"
          className="font-medium text-accent-text underline underline-offset-4"
        >
          Mara Jensen
        </HoverCardTrigger>
        <HoverCardContent className="w-[250px]" align="start">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarImage src={mara} alt="" />
              <AvatarFallback>MJ</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">Mara Jensen</p>
              <p className="text-ui-sm text-fg-muted">Design lead in Ghent</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      approved this
    </div>
  );
}
