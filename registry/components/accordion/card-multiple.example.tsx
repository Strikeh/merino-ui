import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Example() {
  return (
    <Accordion variant="card" multiple defaultValue={["tokens", "motion"]} className="max-w-xl">
      <AccordionItem value="tokens">
        <AccordionTrigger>Design tokens</AccordionTrigger>
        <AccordionPanel>Colours, spacing and radii come from CSS variables.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="motion">
        <AccordionTrigger>Motion</AccordionTrigger>
        <AccordionPanel>Durations shrink to zero when reduced motion is on.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="themes">
        <AccordionTrigger>Themes</AccordionTrigger>
        <AccordionPanel>Switch between light and dark with one attribute.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
