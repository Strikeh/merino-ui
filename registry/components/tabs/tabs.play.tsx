import { Tabs, TabsList, TabsPanel, TabsTab, type TabsProps, type TabsVariant } from "./tabs";

const sections = [
  { name: "Overview", text: "Twelve active projects and three drafts." },
  { name: "Activity", text: "Your team made 48 changes this week." },
  { name: "Members", text: "Seven people can edit this workspace." },
];
const more = [
  { name: "Billing", text: "Your plan and invoices." },
  { name: "Audit log", text: "Who changed what." },
];

type Values = Record<string, string | number | boolean>;

/** The one set of tabs the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const orientation = values.orientation === "vertical" ? "vertical" : "horizontal";
  const folds = values.more === true && orientation === "horizontal";
  // The More menu only shows where tabs do not fit, so it gets two more of them and less room.
  const shown = folds ? [...sections, ...more] : sections;
  return (
    <div className={`w-full ${folds ? "max-w-72" : "max-w-sm"}`}>
      <Tabs
        key={orientation}
        defaultValue="Overview"
        variant={values.variant as TabsVariant}
        size={values.size as TabsProps["size"]}
        orientation={orientation}
      >
        <TabsList aria-label="Project sections" more={folds}>
          {shown.map(({ name }) => (
            <TabsTab key={name} value={name}>
              {name}
            </TabsTab>
          ))}
        </TabsList>
        {shown.map(({ name, text }) => (
          <TabsPanel key={name} value={name}>
            {text}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}

/** How the panel draws a look: two tabs, the first one selected. */
export function Sample({ value }: { prop: string; value: string | number }) {
  const selected =
    value === "pill" ? "rounded-control bg-surface-sunken" : "border-b-2 border-accent";
  return (
    <span className="flex gap-1 text-ui-xs">
      <span className={`px-1.5 py-0.5 text-fg ${selected}`}>Tab</span>
      <span className="px-1.5 py-0.5 text-fg-muted">Tab</span>
    </span>
  );
}

export function snippet() {
  return { children: "…" };
}
