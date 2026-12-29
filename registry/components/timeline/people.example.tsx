import { Avatar, AvatarFallback } from "../avatar/avatar";
import { Timeline, TimelineItem } from "./timeline";

const comments = [
  {
    name: "Ana Verbeke",
    initials: "AV",
    time: "Today, 11:05",
    text: "I moved the delivery date to 8 January.",
  },
  {
    name: "Tom De Smet",
    initials: "TD",
    time: "Yesterday, 16:40",
    text: "The client asked whether delivery can wait until after the holidays.",
  },
  {
    name: "Lise Claes",
    initials: "LC",
    time: "18 Dec, 09:12",
    text: "Quote accepted. Planning the delivery.",
  },
];

export function Example() {
  return (
    <Timeline aria-label="Comments on order 2041" className="max-w-md">
      {comments.map((comment) => (
        <TimelineItem
          key={comment.name}
          title={
            <span className="flex items-center gap-2">
              <Avatar size="xs">
                <AvatarFallback aria-hidden="true">{comment.initials}</AvatarFallback>
              </Avatar>
              {comment.name}
            </span>
          }
          time={comment.time}
        >
          {comment.text}
        </TimelineItem>
      ))}
    </Timeline>
  );
}
