import { OnThisPage } from "./on-this-page";

const sections = [
  { id: "play-otp-overview", label: "Overview", text: "What this release changes." },
  { id: "play-otp-install", label: "Installation", text: "Add the package and its stylesheet." },
  { id: "play-otp-usage", label: "Usage", text: "Pass the headings of your page as items." },
  { id: "play-otp-api", label: "API reference", text: "Every prop, its type and its default." },
  { id: "play-otp-changes", label: "Changes", text: "What moved since the last release." },
];

/** A short page to scroll, so the list has a section to follow. There is nothing to set. */
export function Play() {
  return (
    <div className="grid w-full max-w-md grid-cols-[8rem_minmax(0,1fr)] gap-6">
      <aside>
        <div className="sticky top-4">
          <OnThisPage
            aria-label="Release notes sections"
            items={sections.map(({ id, label }) => ({ id, label }))}
          />
        </div>
      </aside>
      <article className="grid gap-6">
        {sections.map((section) => (
          <section key={section.id}>
            <h3 id={section.id} className="mb-1 scroll-mt-24 font-semibold text-fg">
              {section.label}
            </h3>
            <p className="min-h-48 text-ui-sm text-fg-muted">{section.text}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
