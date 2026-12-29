import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Example() {
  return (
    <Accordion defaultValue={["cancelling"]} className="max-w-xl">
      <AccordionItem value="cancelling">
        <AccordionTrigger>What happens to my data when I cancel?</AccordionTrigger>
        <AccordionPanel>
          <div className="grid gap-3">
            <p>
              Your workspace turns read-only at the end of the billing period. Nothing is deleted
              for 30 days, so you can come back and pick up where you left off.
            </p>
            <ul className="grid list-disc gap-1 ps-5 marker:text-fg-subtle">
              <li>Projects, files and comments stay readable by every member.</li>
              <li>Exports keep working, as CSV or as a full archive.</li>
              <li>After 30 days we delete everything and email the owner a receipt.</li>
            </ul>
            <p>
              <a
                href="#cancellation-policy"
                className="font-medium text-accent-text underline decoration-accent-border underline-offset-4 hover:decoration-current pointer-coarse:inline-flex pointer-coarse:min-h-(--merino-hit-min) pointer-coarse:items-center"
              >
                Read the cancellation policy
              </a>
            </p>
          </div>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="refund">
        <AccordionTrigger>Do I get a refund for unused months?</AccordionTrigger>
        <AccordionPanel>
          Yearly plans are refunded for each full month left; monthly plans end without a refund.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
