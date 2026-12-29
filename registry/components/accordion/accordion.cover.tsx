import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Cover() {
  return (
    <Accordion defaultValue={["trial"]} className="w-[292px] shadow-ui-lg">
      <AccordionItem value="trial">
        <AccordionTrigger>What happens after the trial?</AccordionTrigger>
        <AccordionPanel>Pick a plan, or keep the free one.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="seats">
        <AccordionTrigger>Can I add seats later?</AccordionTrigger>
        <AccordionPanel>Yes, at any time.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="cancel">
        <AccordionTrigger>How do I cancel?</AccordionTrigger>
        <AccordionPanel>In your billing settings.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
