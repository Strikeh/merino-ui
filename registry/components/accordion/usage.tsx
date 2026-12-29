import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Faq() {
  return (
    <Accordion defaultValue={["billing"]}>
      <AccordionItem value="billing">
        <AccordionTrigger>How does billing work?</AccordionTrigger>
        <AccordionPanel>You are charged once a year and can cancel at any time.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="seats">
        <AccordionTrigger>Can I add seats later?</AccordionTrigger>
        <AccordionPanel>Yes. New seats are prorated to your renewal date.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
