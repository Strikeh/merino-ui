"use client";

import {
  MobileAppStoreButton,
  type MobileAppStore,
  type MobileAppStoreButtonSize,
  type MobileAppStoreButtonVariant,
} from "./mobile-app-store-button";

type Values = Record<string, string | number | boolean>;

/** An app's page in each store, as its address reads there. */
const pages: Record<MobileAppStore, string> = {
  "google-play": "https://play.google.com/store/apps/details?id=com.example.app",
  "app-store": "https://apps.apple.com/app/id0000000000",
  "galaxy-store": "https://galaxystore.samsung.com/detail/com.example.app",
};

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const store = values.store as MobileAppStore;
  return (
    <MobileAppStoreButton
      store={store}
      href={pages[store]}
      variant={values.variant as MobileAppStoreButtonVariant}
      size={values.size as MobileAppStoreButtonSize}
      // The pages above belong to no app, so a press stays here.
      onClick={(event) => event.preventDefault()}
    />
  );
}

/** Each look as a sketch: a real badge this small would break the stores' minimum size. */
export function Sample({ value }: { value: string | number }) {
  const ink = value === "filled" ? "#fff" : "#000";
  return (
    <svg viewBox="0 0 48 18" className="h-4.5 w-12" fill="none">
      <rect
        x="0.5"
        y="0.5"
        width="47"
        height="17"
        rx="3.5"
        fill={value === "filled" ? "#000" : "#fff"}
        stroke={value === "filled" ? "#a6a6a6" : "#000"}
      />
      <circle cx="10" cy="9" r="3.5" fill={ink} />
      <path d="M18 6.5h9M18 11.5h22" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function snippet(values: Values) {
  return { props: [`href="${pages[values.store as MobileAppStore]}"`] };
}
