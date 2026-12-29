import { DescriptionItem, DescriptionList } from "./description-list";

export function Example() {
  return (
    <DescriptionList dividers className="max-w-xl">
      <DescriptionItem label="Invoice">INV-0142</DescriptionItem>
      <DescriptionItem label="Attachment">
        <a
          href="#invoice-pdf"
          className="text-accent-text underline underline-offset-4 pointer-coarse:inline-block pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[min(0px,(100%_-_var(--merino-hit-min))/2)]"
        >
          INV-0142.pdf
        </a>
      </DescriptionItem>
      <DescriptionItem label="Notes">
        Split across two payments at the client&apos;s request. The second is due on 23 January
        2027.
      </DescriptionItem>
    </DescriptionList>
  );
}
