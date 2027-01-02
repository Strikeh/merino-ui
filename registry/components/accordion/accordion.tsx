"use client";

import type { CSSProperties, Ref } from "react";
import { createContext, useContext, useState } from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import {
  cn,
  foldContent,
  foldRows,
  foldTurn,
  useControllableState,
  useFold,
} from "@merino-ui/core";

export type AccordionVariant = "divided" | "card";

const VariantContext = createContext<AccordionVariant>("divided");
/** The values that close in this change because another opens. */
const HandoverContext = createContext<readonly unknown[]>([]);
const ItemContext = createContext(false);

export interface AccordionProps extends Omit<
  BaseAccordion.Root.Props,
  "className" | "style" | "ref" | "multiple"
> {
  /** `divided` separates items with hairlines; `card` gives each item its own bordered surface. */
  variant?: AccordionVariant;
  /** Allows several items open at once. Defaults to false: opening one closes the others. */
  multiple?: boolean;
  /** Controlled list of open item values. Pair with onValueChange. */
  value?: string[];
  /** Open item values when uncontrolled. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function Accordion({
  variant = "divided",
  multiple = false,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  className,
  ref,
  ...props
}: AccordionProps) {
  const [value, setValue] = useControllableState<string[]>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  // Read while rendering, so the closing item knows in the same commit that another one opens.
  const [change, setChange] = useState({ value, handover: [] as readonly string[] });
  if (
    change.value.length !== value.length ||
    change.value.some((one, index) => one !== value[index])
  ) {
    const opens = value.some((one) => !change.value.includes(one));
    setChange({
      value,
      handover: opens ? change.value.filter((one) => !value.includes(one)) : [],
    });
  }
  return (
    <VariantContext.Provider value={variant}>
      <HandoverContext.Provider value={change.handover}>
        <BaseAccordion.Root
          ref={ref}
          data-slot="accordion"
          data-variant={variant}
          multiple={multiple}
          value={value}
          onValueChange={(next) => setValue(next)}
          className={cn(
            // Its own, or one nested in another's panel would close on that one's time.
            "[--merino-fold-handover:1]",
            "flex w-full flex-col text-fg",
            variant === "divided" &&
              "overflow-hidden rounded-card border border-(--merino-control-edge) bg-surface [&>[data-slot=accordion-item]+[data-slot=accordion-item]]:border-t [&>[data-slot=accordion-item]+[data-slot=accordion-item]]:border-hairline",
            variant === "card" && "gap-(--merino-gap-inline)",
            className,
          )}
          {...props}
        />
      </HandoverContext.Provider>
    </VariantContext.Provider>
  );
}

export interface AccordionItemProps extends Omit<
  BaseAccordion.Item.Props,
  "className" | "style" | "ref"
> {
  /** Identifies the item in the accordion's value. Required to control it. */
  value: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function AccordionItem({ className, ref, ...props }: AccordionItemProps) {
  const variant = useContext(VariantContext);
  const handsOver = useContext(HandoverContext).includes(props.value);
  return (
    <ItemContext.Provider value={handsOver}>
      <BaseAccordion.Item
        ref={ref}
        data-slot="accordion-item"
        className={cn(
          variant === "card" && "overflow-hidden rounded-card border border-hairline bg-surface",
          className,
        )}
        {...props}
      />
    </ItemContext.Provider>
  );
}

export interface AccordionTriggerProps extends Omit<
  BaseAccordion.Trigger.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}

/** The heading button. It renders inside an h3 by default; pass `headingLevel` on AccordionHeader to change it. */
export function AccordionTrigger({ className, children, ref, ...props }: AccordionTriggerProps) {
  return (
    <BaseAccordion.Header data-slot="accordion-header" className="m-0 flex">
      <BaseAccordion.Trigger
        ref={ref}
        data-slot="accordion-trigger"
        className={cn(
          "group flex min-h-(--merino-control-h-lg) w-full cursor-pointer items-center justify-between gap-(--merino-gap-inline) bg-transparent px-(--merino-card-pad) py-2.5 text-start text-ui-base leading-ui-body font-(--merino-weight-medium) text-fg",
          "transition-colors duration-(--merino-dur-fast) ease-(--merino-ease-standard) hover:bg-surface-hover active:bg-surface-active",
          "data-disabled:cursor-not-allowed data-disabled:text-fg-disabled data-disabled:hover:bg-transparent",
          "pointer-coarse:min-h-(--merino-hit-min)",
          // The list and each card clip at their rounded corners, which would cut an outer focus ring
          // away, so the ring is drawn inside the edge and follows those corners.
          "focus-visible:rounded-card focus-visible:shadow-[inset_0_0_0_2px_var(--merino-ring)]!",
          className,
        )}
        {...props}
      >
        {children}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={cn(
            "size-4 shrink-0 text-fg-muted group-data-panel-open:[rotate:180deg]",
            foldTurn,
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export interface AccordionPanelProps extends Omit<
  BaseAccordion.Panel.Props,
  "className" | "style" | "ref"
> {
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function AccordionPanel({ className, children, ref, ...props }: AccordionPanelProps) {
  const handsOver = useContext(ItemContext);
  const fold = useFold(ref, '[data-slot="accordion"]');
  return (
    <BaseAccordion.Panel
      ref={fold}
      data-slot="accordion-panel"
      data-handover={handsOver ? "" : undefined}
      className={cn(foldRows, foldContent, "text-ui-base leading-ui-body text-fg-muted", className)}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          data-slot="accordion-content"
          className="px-(--merino-card-pad) pb-(--merino-card-pad)"
        >
          {children}
        </div>
      </div>
    </BaseAccordion.Panel>
  );
}
