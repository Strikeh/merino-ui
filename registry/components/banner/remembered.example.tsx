"use client";

import { useState } from "react";
import { Banner, BannerAction } from "./banner";

const STORAGE_KEY = "maintenance-banner-closed";

export function Example() {
  // The caller owns the memory: here the close is kept in localStorage for this browser.
  const [open, setOpen] = useState(
    () => typeof window === "undefined" || window.localStorage.getItem(STORAGE_KEY) !== "1",
  );
  return (
    <div className="grid gap-3">
      <Banner
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) window.localStorage.setItem(STORAGE_KEY, "1");
        }}
        action={<BannerAction href="#status">Read more</BannerAction>}
      >
        Planned maintenance on Sunday 3 January from 02:00 to 03:00.
      </Banner>
      <button
        type="button"
        className="inline-flex h-9 w-fit items-center rounded-button border border-(--merino-control-edge) bg-fill px-3 text-ui-base text-fg hover:bg-fill-hover pointer-coarse:min-h-(--merino-hit-min)"
        onClick={() => {
          window.localStorage.removeItem(STORAGE_KEY);
          setOpen(true);
        }}
      >
        Show the banner again
      </button>
    </div>
  );
}
