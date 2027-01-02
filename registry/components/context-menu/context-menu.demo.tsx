import { useEffect, useRef, useState, type ReactNode } from "react";
import { Kbd } from "../kbd/kbd";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const openIcon = (
  <Icon>
    <path d="M2.5 4.5h4l1.5 1.5h5.5v6h-11z" />
  </Icon>
);
const renameIcon = (
  <Icon>
    <path d="m3 13 .6-2.6 6.9-6.9 2 2-6.9 6.9z" />
  </Icon>
);
const copyIcon = (
  <Icon>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 5.5v-2h-7v7h2" />
  </Icon>
);
const shareIcon = (
  <Icon>
    <path d="M8 2.5v7.5M5 5.5 8 2.5l3 3M3.5 8.5v4.5h9V8.5" />
  </Icon>
);
const viewIcon = (
  <Icon>
    <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
    <path d="M2.5 6.5h11M6.5 6.5V13" />
  </Icon>
);
const trashIcon = (
  <Icon>
    <path d="M3.5 5h9M6.5 5V3.5h3V5M5 5l.5 8h5l.5-8" />
  </Icon>
);

/**
 * `open` opens the menu for a snapshot. It sends a right click to a point inside the area, below its
 * hint, so the menu sits where a pointer would put it rather than at the corner of the page.
 */
export function Demo({ open }: { open?: boolean }) {
  const [pinned, setPinned] = useState(false);
  const [view, setView] = useState("list");
  const [action, setAction] = useState("none");
  const areaRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const area = areaRef.current;
    if (open !== true || !area) return;
    const box = area.getBoundingClientRect();
    area.dispatchEvent(
      new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: box.left + 32,
        clientY: box.top + 56,
      }),
    );
  }, [open]);
  return (
    <div className="flex min-h-[28rem] flex-col items-start gap-3">
      <span className="text-ui-sm text-fg-muted" aria-live="polite">
        Last action: {action}. Showing the {view} view, {pinned ? "pinned" : "not pinned"}.
      </span>
      <ContextMenu>
        <ContextMenuTrigger
          ref={areaRef}
          aria-label="Quarterly report, right click for actions"
          className="flex h-48 w-80 max-w-full items-start justify-center border border-dashed border-border-strong bg-surface p-4 text-ui-base text-fg-muted"
        >
          <span>
            Right click or press <Kbd keys="Shift F10" />
          </span>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>Quarterly report.pdf</ContextMenuLabel>
            <ContextMenuItem icon={openIcon} shortcut="Mod O" onClick={() => setAction("open")}>
              Open
            </ContextMenuItem>
            <ContextMenuItem icon={renameIcon} shortcut="Mod R" onClick={() => setAction("rename")}>
              Rename
            </ContextMenuItem>
            <ContextMenuItem
              icon={copyIcon}
              shortcut="Mod D"
              onClick={() => setAction("duplicate")}
            >
              Duplicate
            </ContextMenuItem>
            <ContextMenuItem icon={shareIcon} disabled>
              Share
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pin to top
          </ContextMenuCheckboxItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger icon={viewIcon}>View as</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuRadioGroup value={view} onValueChange={setView}>
                <ContextMenuRadioItem value="list">List</ContextMenuRadioItem>
                <ContextMenuRadioItem value="grid">Grid</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem tone="danger" icon={trashIcon} onClick={() => setAction("delete")}>
            Delete file
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

export const themeProbe = {
  selector: '[data-slot="context-menu"]',
  hook: "--merino-dialog-shadow",
  property: "box-shadow",
  open: true,
};

export const keyboardPath = [
  { press: "Tab", expectFocus: '[data-slot="context-menu-trigger"]' },
  { press: "Shift+F10", expectVisible: '[data-slot="context-menu"]' },
  { press: "ArrowDown", expectFocus: '[data-slot="context-menu-item"]:focus' },
  { press: "ArrowDown", expectFocus: '[data-slot="context-menu-item"]:focus' },
  {
    press: "Escape",
    expectHidden: '[data-slot="context-menu"]',
    expectFocus: '[data-slot="context-menu-trigger"]',
  },
];
