import type { ReactNode } from "react";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

function SettingsHeading({
  icon,
  title,
  summary,
}: {
  icon: ReactNode;
  title: string;
  summary: string;
}) {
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

/** `open` starts the first item of each accordion open, so a snapshot can capture it. */
export function Demo({ open }: { open?: boolean }) {
  const first = open === true ? ["shipping"] : [];
  return (
    <div className="grid max-w-xl gap-8">
      <Accordion defaultValue={first}>
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping and delivery</AccordionTrigger>
          <AccordionPanel>
            Orders leave the warehouse within two working days. You get a tracking link by email as
            soon as the parcel is on its way.
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionPanel>
            Send an unused item back within 30 days for a full refund.
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="warranty" disabled>
          <AccordionTrigger>Extended warranty</AccordionTrigger>
          <AccordionPanel>Not available for this product.</AccordionPanel>
        </AccordionItem>
      </Accordion>
      <Accordion variant="card" multiple defaultValue={first}>
        <AccordionItem value="shipping">
          <AccordionTrigger>Can I change my address?</AccordionTrigger>
          <AccordionPanel>Until the order ships, from your account page.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="invoice">
          <AccordionTrigger>Where do I find my invoice?</AccordionTrigger>
          <AccordionPanel>
            Under Orders, choose an order and select Download invoice.
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <Accordion defaultValue={open === true ? ["notifications"] : []}>
        <AccordionItem value="notifications">
          <AccordionTrigger>
            <SettingsHeading
              icon={<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3L4 11ZM6.5 14h3" />}
              title="Notifications"
              summary="Email and mobile push"
            />
          </AccordionTrigger>
          <AccordionPanel>
            <div className="grid gap-3 ps-11">
              <p>Mentions and replies reach you at once. Everything else waits for the digest.</p>
              <ul className="grid list-disc gap-1 ps-5 marker:text-fg-subtle">
                <li>Daily digest at 9:00 on working days.</li>
                <li>Nothing on weekends unless someone mentions you.</li>
              </ul>
              <p>
                <a
                  href="#notification-rules"
                  className="font-medium text-accent-text underline decoration-accent-border underline-offset-4 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
                >
                  Read how notifications work
                </a>
              </p>
            </div>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="devices">
          <AccordionTrigger>
            <SettingsHeading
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
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="accordion-item"] + [data-slot="accordion-item"]',
  hook: "--merino-hairline",
  property: "border-top-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="accordion-trigger"]' },
  {
    press: "Enter",
    expectAttr: {
      selector: '[data-slot="accordion-trigger"]',
      name: "aria-expanded",
      value: "true",
    },
  },
  {
    press: "Tab",
    expectFocus: '[data-slot="accordion-item"]:nth-child(2) [data-slot="accordion-trigger"]',
  },
  {
    press: "Space",
    expectAttr: {
      selector: '[data-slot="accordion-item"]:nth-child(2) [data-slot="accordion-trigger"]',
      name: "aria-expanded",
      value: "true",
    },
  },
];
