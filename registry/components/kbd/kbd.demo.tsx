import { Kbd } from "./kbd";

export function Demo() {
  return (
    <div className="flex flex-col gap-4 text-ui-base text-fg">
      <p className="flex flex-wrap items-center gap-4">
        <Kbd keys="Mod K" />
        <Kbd keys="Mod Shift P" />
        <Kbd>Esc</Kbd>
      </p>
      <p className="flex flex-wrap items-center gap-4">
        <Kbd platform="mac" keys="Ctrl Alt Shift Mod P" />
        <Kbd platform="mac" variant="plain" keys="Shift Mod P" />
        <Kbd platform="windows" variant="plain" keys="Mod Shift P" />
      </p>
      <p>
        Press <Kbd>/</Kbd> to search
      </p>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="kbd-key"]',
  hook: "--merino-fg-muted",
  property: "color",
};

export const keyboardPath = [{ press: "Tab", expectHidden: '[data-slot="kbd"]:focus' }];
