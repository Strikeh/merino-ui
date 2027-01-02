"use client";

import { useState } from "react";
import { Banner, BannerAction } from "./banner";

export function Example() {
  // Your own connection check sets this; here a switch stands in for the network.
  const [online, setOnline] = useState(false);
  return (
    <div className="grid w-full gap-3">
      <Banner
        tone="warning"
        open={!online}
        closable={false}
        action={<BannerAction onClick={() => setOnline(true)}>Retry now</BannerAction>}
      >
        You are offline. Changes are kept here and sent when the connection is back.
      </Banner>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => setOnline((value) => !value)}
      >
        {online ? "Drop the connection" : "Restore the connection"}
      </button>
    </div>
  );
}
