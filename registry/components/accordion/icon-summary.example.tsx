import type { ReactNode } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

function Heading({ icon, title, summary }: { icon: ReactNode; title: string; summary: string }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-control border border-(--merino-control-edge) bg-fill text-fg-muted"
      >
        <svg
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon}
        </svg>
      </span>
      <span className="flex min-w-0 flex-col">
        <span>{title}</span>
        <span className="text-ui-sm font-normal text-fg-muted">{summary}</span>
      </span>
    </span>
  );
}

export function Example() {
  return (
    <Accordion defaultValue={["notifications"]} className="max-w-xl">
      <AccordionItem value="notifications">
        <AccordionTrigger>
          <Heading
            icon={<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3L4 11ZM6.5 14h3" />}
            title="Notifications"
            summary="Email and mobile push"
          />
        </AccordionTrigger>
        <AccordionPanel>
          <p className="ps-11">
            Mentions and replies reach you at once; everything else arrives in a daily digest at
            9:00.
          </p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="privacy">
        <AccordionTrigger>
          <Heading
            icon={<path d="M8 2.5 3 4.5V8c0 3 2.2 5 5 5.5 2.8-.5 5-2.5 5-5.5V4.5l-5-2Z" />}
            title="Privacy"
            summary="Profile visible to your team"
          />
        </AccordionTrigger>
        <AccordionPanel>
          <p className="ps-11">
            People outside your team see your name only, never your email or your projects.
          </p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="devices">
        <AccordionTrigger>
          <Heading
            icon={<path d="M2.5 4h11v7h-11zM6 13.5h4M8 11v2.5" />}
            title="Devices"
            summary="3 signed in"
          />
        </AccordionTrigger>
        <AccordionPanel>
          <p className="ps-11">
            A MacBook and an iPhone in Brussels and a Windows PC in Lisbon, all active this week.
          </p>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
