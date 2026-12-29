import {
  MobileAppStoreButton,
  type MobileAppStore,
  type MobileAppStoreButtonSize,
  type MobileAppStoreButtonVariant,
} from "./mobile-app-store-button";

const stores: { store: MobileAppStore; href: string }[] = [
  { store: "app-store", href: "#app-store" },
  { store: "google-play", href: "#google-play" },
  { store: "galaxy-store", href: "#galaxy-store" },
];
const variants: MobileAppStoreButtonVariant[] = ["filled", "outline"];
const sizes: MobileAppStoreButtonSize[] = ["md", "lg"];

export function Demo() {
  return (
    <div className="grid gap-8">
      {variants.map((variant) => (
        <div key={variant} className="grid gap-4">
          {sizes.map((size) => (
            <div key={size} className="flex flex-wrap gap-3">
              {stores.map(({ store, href }) => (
                <MobileAppStoreButton
                  key={store}
                  store={store}
                  href={href}
                  variant={variant}
                  size={size}
                />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// The badge itself takes no theme colour. The words of a caller's own picture do, while it loads.
export const themeProbe = {
  selector: '[data-slot="mobile-app-store-button"]',
  hook: "--merino-fg",
  property: "color",
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-store="app-store"][data-variant="filled"][data-size="md"]' },
  {
    press: "Tab",
    expectFocus: '[data-store="google-play"][data-variant="filled"][data-size="md"]',
  },
  {
    press: "Tab",
    expectFocus: '[data-store="galaxy-store"][data-variant="filled"][data-size="md"]',
  },
];
