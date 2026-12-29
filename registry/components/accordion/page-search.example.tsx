import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "./accordion";

export function Example() {
  return (
    <Accordion hiddenUntilFound className="max-w-xl">
      <AccordionItem value="export">
        <AccordionTrigger>How do I export my contacts?</AccordionTrigger>
        <AccordionPanel>
          Open Contacts, choose Export and pick CSV or vCard. Large lists arrive by email.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="sso">
        <AccordionTrigger>Can we sign in with our company account?</AccordionTrigger>
        <AccordionPanel>
          Yes. Single sign-on works with SAML and OpenID Connect on the Business plan.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="api">
        <AccordionTrigger>Is there a limit on API requests?</AccordionTrigger>
        <AccordionPanel>
          Each workspace may send 600 requests per minute; a 429 response says when to retry.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
