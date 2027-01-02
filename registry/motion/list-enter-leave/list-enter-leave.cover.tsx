import { Icon, Panel } from "../../covers/kit";

const row = "flex items-center gap-3 px-4 font-medium";

export function Cover() {
  return (
    <Panel className="w-[272px] divide-y divide-hairline p-0">
      <div className={`${row} h-11`}>
        <Icon name="file" className="text-fg-muted" />
        Offer.pdf
      </div>
      <div className={`${row} h-9 overflow-hidden bg-accent/10 text-accent-text`}>
        <Icon name="plus" />
        <span className="opacity-75">Brief.pdf</span>
      </div>
      <div className={`${row} h-11`}>
        <Icon name="file" className="text-fg-muted" />
        Terms.pdf
      </div>
      <div className={`${row} h-6 overflow-hidden opacity-30`}>
        <Icon name="file" />
        Old notes.pdf
      </div>
    </Panel>
  );
}
