import { Banner, type BannerTone } from "./banner";

const tones: Array<[BannerTone, string]> = [
  ["info", "Planned maintenance on Sunday from 02:00 to 03:00."],
  ["warning", "Your trial ends in 3 days."],
  ["danger", "The last payment failed."],
  ["success", "Your domain is verified."],
  ["neutral", "Drafts are now saved every 30 seconds."],
];

export function Example() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      {tones.map(([tone, text]) => (
        <Banner key={tone} tone={tone} closable={false} label={`${tone} announcement`}>
          {text}
        </Banner>
      ))}
    </div>
  );
}
