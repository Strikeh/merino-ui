"use client";

import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn, useControllableState } from "@merino-ui/core";

interface TreeState {
  value: string | null;
  select: (value: string) => void;
  depth: number;
}

const TreeContext = createContext<TreeState>({ value: null, select: () => undefined, depth: 0 });

export interface TreeViewProps extends Omit<
  useRender.ComponentProps<"ul">,
  "className" | "style" | "ref" | "defaultValue"
> {
  /** The current row's value. Pair with onValueChange; null marks no row. */
  value?: string | null;
  /** The current row when uncontrolled. */
  defaultValue?: string | null;
  /** Called with a row's value when a person picks it. */
  onValueChange?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

/**
 * Nested rows that open and close, such as folders and files. Every row is a tab stop, closed
 * branches leave the tab order, and one row can be current. Fill it with TreeItem.
 */
export function TreeView({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  className,
  style,
  render,
  ref,
  ...props
}: TreeViewProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
  });
  const hooks: Record<`data-${string}`, string | undefined> = {
    "data-slot": "tree-view",
  };
  const list = useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(
      {
        ...hooks,
        style,
        className: cn("flex w-full flex-col gap-px text-ui-sm leading-ui-body text-fg", className),
      },
      props,
    ),
  });
  return (
    <TreeContext.Provider value={{ value, select: setValue, depth: 0 }}>
      {list}
    </TreeContext.Provider>
  );
}

export interface TreeItemProps {
  /** The row's text, such as a file name. */
  label: ReactNode;
  /** A 16 px icon before the label. */
  icon?: ReactNode;
  /** Identifies a row that can be current. A row without children and without value only shows text. */
  value?: string;
  /** Nested TreeItem rows. A row with children opens and closes. */
  children?: ReactNode;
  /** Controlled open state of a row with children. Pair with onOpenChange. */
  open?: boolean;
  /** Open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Renders a leaf row as another element, such as a link: render={<a href="/clients/acme" />}. */
  render?: ReactElement;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLLIElement>;
}

const rowClass = cn(
  "relative flex min-h-(--merino-control-h-sm) w-full min-w-0 cursor-pointer items-center gap-2 rounded-button pe-2 text-start text-fg",
  // Each level indents by 1.25rem; the start padding of the first level matches the end padding.
  "ps-[calc(var(--merino-tree-depth)*1.25rem+0.5rem)]",
  "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover",
  "aria-[current]:bg-accent-subtle aria-[current]:text-accent-text aria-[current]:hover:bg-accent-subtle-hover",
  "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent",
  "pointer-coarse:min-h-(--merino-hit-min)",
  // A nested group clips what overflows it while it folds, which would cut the usual outer focus
  // ring, so rows draw the ring inside their edge.
  "focus-visible:shadow-[inset_0_0_0_2px_var(--merino-ring)]!",
);

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      data-slot="tree-view-chevron"
      viewBox="0 0 16 16"
      className={cn(
        "size-4 shrink-0 text-fg-muted [transition:rotate_var(--merino-spring-toggle)] group-data-panel-open/tree-row:[rotate:90deg]",
        // Turned, not mirrored: a mirrored arrow would point up once the branch is open. Not rtl:, which
        // would also turn it in a left-to-right part of a right-to-left page.
        "[[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:group-not-data-panel-open/tree-row:[rotate:180deg]",
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 4 4 4-4 4" />
    </svg>
  );
}

function RowContent({ icon, label }: { icon?: ReactNode; label: ReactNode }) {
  return (
    <>
      {icon ? (
        <span
          aria-hidden="true"
          data-slot="tree-view-icon"
          className="flex size-4 shrink-0 items-center justify-center text-fg-muted in-aria-[current]:text-current [&>svg]:size-4"
        >
          {icon}
        </span>
      ) : null}
      <span data-slot="tree-view-label" className="truncate">
        {label}
      </span>
    </>
  );
}

/** One row. With children it opens and closes on Base UI Collapsible; without, it can be current. */
export function TreeItem({
  label,
  icon,
  value,
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  render,
  className,
  style,
  ref,
}: TreeItemProps) {
  const tree = useContext(TreeContext);
  const depthStyle = { "--merino-tree-depth": tree.depth } as CSSProperties;
  const current = value !== undefined && tree.value === value;
  const branch = children !== undefined && children !== null && children !== false;

  if (!branch) {
    return (
      <li ref={ref} data-slot="tree-view-item" className={cn("min-w-0", className)} style={style}>
        <BaseButton
          data-slot="tree-view-row"
          aria-current={current ? (render ? "page" : "true") : undefined}
          disabled={disabled}
          render={render}
          nativeButton={render === undefined}
          // Base UI gives a non-native button role="button"; a link row keeps its link role.
          {...(render ? { role: undefined } : null)}
          onClick={value === undefined ? undefined : () => tree.select(value)}
          className={rowClass}
          style={depthStyle}
        >
          {/* Leaves keep the chevron's width so their icons line up with their sibling branches'. */}
          <span aria-hidden="true" className="size-4 shrink-0" />
          <RowContent icon={icon} label={label} />
        </BaseButton>
      </li>
    );
  }

  return (
    <li ref={ref} data-slot="tree-view-item" className={cn("min-w-0", className)} style={style}>
      <BaseCollapsible.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
        disabled={disabled}
        render={<div />}
      >
        <BaseCollapsible.Trigger
          data-slot="tree-view-row"
          className={cn(rowClass, "group/tree-row")}
          style={depthStyle}
        >
          <Chevron />
          <RowContent icon={icon} label={label} />
        </BaseCollapsible.Trigger>
        {/* Follows the fold-open recipe: rows 0fr to 1fr reach the natural height without
            measuring; closed groups stay mounted and inert, so their rows leave the tab order. */}
        <BaseCollapsible.Panel
          keepMounted
          data-slot="tree-view-group"
          render={(domProps, state) => {
            const shown = state.open && state.transitionStatus !== "starting";
            return (
              <div {...domProps} data-state={shown ? "open" : "closed"} inert={!state.open}>
                {domProps.children}
              </div>
            );
          }}
          className={cn(
            "grid grid-rows-[0fr] opacity-0",
            "[transition:grid-template-rows_var(--merino-dur-base)_var(--merino-ease-standard),opacity_var(--merino-dur-base)_var(--merino-ease-standard)]",
            "motion-reduce:[transition:opacity_var(--merino-dur-base)_var(--merino-ease-standard)] [[data-motion=reduced]_&]:[transition:opacity_var(--merino-dur-base)_var(--merino-ease-standard)]",
            "data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-100",
          )}
        >
          <ul
            data-slot="tree-view-children"
            className="flex min-h-0 flex-col gap-px overflow-hidden pt-px"
          >
            <TreeContext.Provider value={{ ...tree, depth: tree.depth + 1 }}>
              {children}
            </TreeContext.Provider>
          </ul>
        </BaseCollapsible.Panel>
      </BaseCollapsible.Root>
    </li>
  );
}
