import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Example() {
  return (
    <Accordion className="max-w-xl" keepMounted>
      <AccordionItem value="profile">
        <AccordionTrigger>Profile</AccordionTrigger>
        <AccordionPanel>Name, photo and the language of your account.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionTrigger>Security</AccordionTrigger>
        <AccordionPanel>Password, two-step sign-in and active sessions.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing" disabled>
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionPanel>Only the account owner can see invoices.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
