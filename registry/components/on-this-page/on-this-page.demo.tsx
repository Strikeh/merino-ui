import { OnThisPage } from "./on-this-page";

const sections = [
  {
    id: "demo-otp-overview",
    label: "Overview",
    text: "A short summary of what this release changes.",
  },
  {
    id: "demo-otp-install",
    label: "Installation",
    text: "Add the package and import its stylesheet once.",
  },
  { id: "demo-otp-usage", label: "Usage", text: "Pass the headings of your page as items." },
  { id: "demo-otp-api", label: "API reference", text: "Every prop, its type and its default." },
];

export function Demo() {
  return (
    <div className="grid grid-cols-[11rem_minmax(0,1fr)] gap-8">
      <aside>
        <div className="sticky top-4">
          <OnThisPage
            aria-label="Release notes sections"
            items={[
              ...sections.map(({ id, label }) => ({ id, label })),
              { id: "demo-otp-props", label: "Props", level: 2 as const },
            ]}
          />
        </div>
      </aside>
      <article className="grid gap-10">
        {sections.map((section) => (
          <section key={section.id} className="scroll-mt-24">
            <h3 id={section.id} className="mb-2 scroll-mt-24 text-ui-lg font-semibold text-fg">
              {section.label}
            </h3>
            <p className="min-h-48 text-ui-base text-fg-muted">{section.text}</p>
          </section>
        ))}
        <section>
          <h4 id="demo-otp-props" className="mb-2 scroll-mt-24 font-semibold text-fg">
            Props
          </h4>
          <p className="min-h-48 text-ui-base text-fg-muted">Items, value, offset and heading.</p>
        </section>
      </article>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="on-this-page-bar"]',
  hook: "--merino-fg",
  property: "background-color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="on-this-page-link"]:focus' },
  { press: "Tab", expectFocus: '[data-slot="on-this-page-link"]:focus' },
];
