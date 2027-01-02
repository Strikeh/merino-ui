import { Lines, Page, Trail } from "../../covers/kit";

export const coverWidth = 416;
export const drawingPart = "div:last-child > div:has(> span.h-7)";

export function Cover() {
  return (
    <div className="relative flex w-[340px]">
      <Page className="h-[184px] w-[276px] p-5">
        <Lines widths={["36%"]} bar="h-3.5" />
        <Lines className="mt-5" widths={["46%", "40%", "44%", "32%", "42%"]} />
      </Page>
      <Trail
        className="absolute top-0 left-[132px]"
        at={[
          { translate: "64px 0", opacity: 0.4 },
          { translate: "30px 0", opacity: 0.7 },
          { opacity: 1 },
        ]}
      >
        <div className="h-[184px] w-[144px] rounded-e-[18px] border border-hairline bg-surface-raised p-4 shadow-ui-lg">
          <Lines widths={["54%"]} bar="h-3 bg-fg/70" />
          <Lines className="mt-5" widths={["100%", "86%", "94%"]} />
          <span className="mt-6 block h-7 rounded-[7px] bg-accent" />
        </div>
      </Trail>
    </div>
  );
}
