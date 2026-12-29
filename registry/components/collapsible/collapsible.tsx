"use client";

import type { CSSProperties, Ref } from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "@merino-ui/core";

export interface CollapsibleProps extends Omit<
  BaseCollapsible.Root.Props,
  "className" | "style" | "ref" | "onOpenChange"
> {
  /** Controlled open state. Pair with onOpenChange. */
  open?: boolean;
  /** Open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function Collapsible({ onOpenChange, className, ref, ...props }: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      ref={ref}
      data-slot="collapsible"
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      className={cn("flex w-full flex-col text-fg", className)}
      {...props}
    />
  );
}

export interface CollapsibleTriggerProps extends Omit<
  BaseCollapsible.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens and closes the panel. Pass render={<Button />} to use your own control: it brings its own look. */
export function CollapsibleTrigger({
  className,
  children,
  render,
  ref,
  ...props
}: CollapsibleTriggerProps) {
  if (render) {
    return (
      <BaseCollapsible.Trigger
        ref={ref}
        data-slot="collapsible-trigger"
        render={render}
        className={cn("self-start", className)}
        {...props}
      >
        {children}
      </BaseCollapsible.Trigger>
    );
  }
  return (
    <BaseCollapsible.Trigger
      ref={ref}
      data-slot="collapsible-trigger"
      className={cn(
        "group inline-flex min-h-(--merino-control-h-md) cursor-pointer items-center gap-(--merino-gap-inline) self-start rounded-button bg-transparent text-ui-base leading-ui-body font-(--merino-weight-medium) text-fg",
        "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:text-fg-muted",
        "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled",
        "pointer-coarse:min-h-(--merino-hit-min)",
        className,
      )}
      {...props}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={cn(
          "size-4 shrink-0 text-fg-muted [transition:rotate_var(--merino-spring-toggle)] group-data-panel-open:[rotate:90deg]",
          // Turned, not mirrored: a mirrored arrow would point up once the panel is open. Not rtl:, which
          // would also turn it in a left-to-right part of a right-to-left page.
          "[[dir=rtl]_&:not([dir=rtl]_[dir=ltr]_*)]:group-not-data-panel-open:[rotate:180deg]",
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 4 4 4-4 4" />
      </svg>
    </BaseCollapsible.Trigger>
  );
}

export interface CollapsiblePanelProps extends Omit<
  BaseCollapsible.Panel.Props,
  "className" | "style" | "ref"
> {
  /** Lines of text that stay in view while the panel is closed; the last one ends in an ellipsis. */
  clampLines?: number;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Follows the fold-open recipe on the panel itself: a grid row going from 0fr to 1fr reaches the
 * natural height without measuring. The panel stays mounted and inert while closed. Reduced motion
 * keeps the fade and drops the height, as the recipe does.
 *
 * With clampLines the row holds only what lies past those lines: the panel pads their height back in
 * and the content's negative margin takes it out of the row, so the fold starts at the last visible
 * line. The text is on screen while closed, so the panel is then neither faded, hidden nor inert.
 */
export function CollapsiblePanel({
  clampLines,
  className,
  style,
  children,
  ref,
  ...props
}: CollapsiblePanelProps) {
  const clamps = clampLines !== undefined;
  return (
    <BaseCollapsible.Panel
      ref={ref}
      keepMounted
      data-slot="collapsible-panel"
      render={(domProps, state) => {
        const open = state.open && state.transitionStatus !== "starting";
        if (!clamps) {
          return (
            <div {...domProps} data-state={open ? "open" : "closed"} inert={!state.open}>
              {domProps.children}
            </div>
          );
        }
        // Base UI hides the panel once its fold has ended, one step after "ending"; cutting the text on
        // the state instead would snap it to its first lines for a frame before the fold starts.
        const cut = domProps.hidden === true;
        return (
          <div
            {...domProps}
            hidden={undefined}
            data-state={open ? "open" : "closed"}
            data-clamped={cut ? "" : undefined}
          >
            {domProps.children}
          </div>
        );
      }}
      className={cn(
        "group/panel grid grid-rows-[0fr] text-ui-base leading-ui-body text-fg-muted data-[state=open]:grid-rows-[1fr]",
        clamps
          ? "pb-[calc(var(--collapsible-lines)*1lh)] [transition:grid-template-rows_var(--merino-dur-base)_var(--merino-ease-standard)] motion-reduce:[transition:none] [[data-motion=reduced]_&]:[transition:none]"
          : cn(
              "opacity-0 data-[state=open]:opacity-100",
              "[transition:grid-template-rows_var(--merino-dur-base)_var(--merino-ease-standard),opacity_var(--merino-dur-base)_var(--merino-ease-standard)]",
              "motion-reduce:[transition:opacity_var(--merino-dur-base)_var(--merino-ease-standard)] [[data-motion=reduced]_&]:[transition:opacity_var(--merino-dur-base)_var(--merino-ease-standard)]",
            ),
        className,
      )}
      style={clamps ? ({ "--collapsible-lines": clampLines, ...style } as CSSProperties) : style}
      {...props}
      // The cut text is already in the page for its search; until-found would blank the lines in view.
      hiddenUntilFound={clamps ? false : props.hiddenUntilFound}
    >
      <div
        data-slot="collapsible-content"
        className={cn(
          "min-h-0 overflow-hidden",
          clamps &&
            "-mb-[calc(var(--collapsible-lines)*1lh)] group-data-clamped/panel:line-clamp-(--collapsible-lines)",
        )}
      >
        {children}
      </div>
    </BaseCollapsible.Panel>
  );
}
