import { Lines, Page } from "../../covers/kit";
import { Banner, BannerAction } from "./banner";

export const coverWidth = 448;

export function Cover() {
  return (
    <Page className="h-[186px] w-[364px]">
      <Banner action={<BannerAction href="#">See what is new</BannerAction>}>
        Version 2 is here.
      </Banner>
      <div className="p-5">
        <Lines widths={["42%"]} bar="h-3.5" />
        <Lines className="mt-5" widths={["96%", "88%", "54%"]} />
      </div>
    </Page>
  );
}
