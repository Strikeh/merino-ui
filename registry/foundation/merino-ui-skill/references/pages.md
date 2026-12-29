# Page guide

The right items in the usual order still make a page that could come from any kit. This guide is how a
Merino UI page is laid out: a list, a settings page, a form or an overview.

**A company's brand or an existing design goes first.** Where the project has screens, a brand file or a
design the user points to, build the new page like those, and take from this guide only what they leave
open. It applies in full to a project with no design of its own.

The words, labels, decoration and last look of every page are in `look.md`; keep those too.

## How to use it

1. Read `look.md`, [On every page](#on-every-page) and the one section for your page.
2. Run that section's install command, then do the setup notes it prints.
3. Start from the section's code. It holds every item the page needs with the props it takes, so do not
   fetch the catalog, the item pages or the installed source for these items. Read an item's page only for
   something the code does not show.
4. Swap in the real records, words and actions. Keep the layout.

Everything here is free. Charts, sidebars and finished pages are Pro items: do not imitate one by hand.

## On every page

- **The typeface is Merino's.** The foundation installs Instrument Sans. A font that came with a project
  template (Geist, Inter, Arial, `system-ui`) is a leftover: remove its import and add
  `@theme inline { --font-sans: var(--merino-font-sans); }` to the global stylesheet.
- **So are the template's colours.** A shadcn template's `--color-accent`, `--color-border`,
  `--color-ring` and `--radius-*` lines override Merino's: ticked boxes and chosen radios almost vanish.
  Delete those lines from its `@theme inline` block, unless the project has a design of its own.
- **The page stands on the library's ground.** `bg-bg text-fg font-sans` on the outermost element.
- **A title that carries the page.** Large, in `font-display`, and under it one sentence that says how
  things stand now, worked out from the data: "3 orders wait for you, 41 are on their way." Not a
  description of the page, and not a row of counts.
- **Fill, do not outline.** Group with `rounded-card bg-fill` and with space. No border around the page's
  content, no card with an outline, no shadow on a group.
- **Open, not boxed.** The main records sit on the page itself. Only what needs attention gets a fill.
- **What waits comes first.** Things that need the reader stand above the things that are fine.
- **One `primary` button** per view.
- A removal asks first in an `alert-dialog`; a change that applies at once confirms with a `toast` that
  offers Undo.

## A list of records

For people, files, orders, keys.

```sh
npx shadcn@latest add $(for i in button icon-button tabs search-field list avatar badge dropdown-menu alert-dialog empty-state toast dialog text-field select; do echo https://merino-ui.com/r/$i.json; done)
```

- Order: title and sentence with the `primary` button, one bar (state tabs with counts, a narrow search),
  what waits on a fill, then the rest as an open list.
- Tabs replace a state filter. Any further filter goes behind one quiet `dropdown-menu` button, never a row
  of selects.
- A row holds a mark, a name and one second line. At its end: at most one value the reader can change, as
  a `ghost` button with a menu, then one `icon-button`.
- Use `table` only when readers compare numbers down a column or sort by them.
- `max-w-3xl` for up to four facts per row, `max-w-5xl` above that.
- Add a record in a `dialog` with a `text-field` and a `select`, as in the code.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/merino-ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { Badge } from "@/components/merino-ui/badge";
import { Button } from "@/components/merino-ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/merino-ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/components/merino-ui/empty-state";
import { IconButton } from "@/components/merino-ui/icon-button";
import { List, ListItem } from "@/components/merino-ui/list";
import { SearchField } from "@/components/merino-ui/search-field";
import { Select } from "@/components/merino-ui/select";
import { Tabs, TabsList, TabsTab } from "@/components/merino-ui/tabs";
import { TextField } from "@/components/merino-ui/text-field";
import { ToastProvider, useToast } from "@/components/merino-ui/toast";

type State = "To approve" | "Packing" | "Delivered" | "Returned";
type Order = { id: string; name: string; total: string; owner: string; state: State };

const OWNERS = ["Ines", "Kofi", "Lena"];
const STATES: State[] = ["To approve", "Packing", "Delivered", "Returned"];
const START: Order[] = [
  { id: "1044", name: "Harbour Studio", total: "€420", owner: "Ines", state: "To approve" },
  { id: "1043", name: "Orchard Books", total: "€58", owner: "Kofi", state: "To approve" },
  { id: "1042", name: "Lumen Clinic", total: "€730", owner: "Lena", state: "Packing" },
  { id: "1039", name: "Tidewater", total: "€212", owner: "Ines", state: "Packing" },
  { id: "1041", name: "Fieldwork", total: "€96", owner: "Kofi", state: "Delivered" },
  { id: "1040", name: "Marlow & Co", total: "€1,280", owner: "Lena", state: "Returned" },
];

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      className="size-4 text-fg-subtle"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function Orders() {
  const toast = useToast();
  const [orders, setOrders] = useState(START);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("All");
  const [removing, setRemoving] = useState<Order | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [customer, setCustomer] = useState("");
  const [owner, setOwner] = useState("Ines");

  const count = (state: string) =>
    state === "All" ? orders.length : orders.filter((order) => order.state === state).length;
  const visible = orders.filter(
    (order) =>
      (tab === "All" || order.state === tab) &&
      order.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const waiting = visible.filter((order) => order.state === "To approve");
  const rest = visible.filter((order) => order.state !== "To approve");

  const update = (id: string, change: Partial<Order>) =>
    setOrders((all) => all.map((order) => (order.id === id ? { ...order, ...change } : order)));

  function add(event: FormEvent) {
    event.preventDefault();
    if (!customer.trim()) return;
    const id = String(Math.max(...orders.map((o) => Number(o.id))) + 1);
    setOrders((all) => [{ id, name: customer, total: "€0", owner, state: "To approve" }, ...all]);
    setCustomer("");
    setDrafting(false);
  }

  const row = (order: Order) => (
    <ListItem
      key={order.id}
      className="py-3.5"
      media={
        <Avatar>
          <AvatarFallback>{order.name.slice(0, 2)}</AvatarFallback>
        </Avatar>
      }
      title={
        <span className="flex min-w-0 flex-wrap items-center gap-x-2">
          <span className="min-w-0 truncate">{order.name}</span>
          {order.state === "Returned" ? (
            <Badge tone="warning" size="sm">
              Returned
            </Badge>
          ) : null}
        </span>
      }
      description={`Order ${order.id}, ${order.total}`}
      actions={
        <>
          {order.state === "To approve" ? (
            <Button size="sm" onClick={() => update(order.id, { state: "Packing" })}>
              Approve
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Owner of order ${order.id}: ${order.owner}`}
                render={<Button size="sm" variant="ghost" />}
              >
                {order.owner}
                <Chevron />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuRadioGroup
                  value={order.owner}
                  onValueChange={(next: string) => {
                    update(order.id, { owner: next });
                    toast.add({
                      title: `${next} now owns order ${order.id}`,
                      action: {
                        label: "Undo",
                        onClick: () => update(order.id, { owner: order.owner }),
                      },
                    });
                  }}
                >
                  {OWNERS.map((person) => (
                    <DropdownMenuRadioItem key={person} value={person} closeOnClick>
                      {person}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <IconButton label={`Remove order ${order.id}`} onClick={() => setRemoving(order)}>
            <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" className="size-4">
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </IconButton>
        </>
      }
    />
  );

  return (
    <div className="min-h-screen bg-bg font-sans text-fg">
      <main className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 sm:py-16">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-1.5">
            <h1 className="font-display text-ui-4xl leading-ui-title font-semibold tracking-ui-title">
              Orders
            </h1>
            <p className="text-ui-lg text-fg-muted">
              {count("To approve")} orders wait for your approval. {count("Packing")} more are being
              packed.
            </p>
          </div>
          <Dialog open={drafting} onOpenChange={setDrafting}>
            <DialogTrigger render={<Button variant="primary" />}>New order</DialogTrigger>
            <DialogContent>
              <DialogTitle>New order</DialogTitle>
              <DialogDescription>It waits for approval once you add it.</DialogDescription>
              <form onSubmit={add} className="grid gap-4">
                <TextField label="Customer" value={customer} onValueChange={setCustomer} />
                <Select
                  label="Owner"
                  options={OWNERS.map((person) => ({ value: person, label: person }))}
                  value={owner}
                  onValueChange={(next) => setOwner(next ?? "Ines")}
                />
                <DialogFooter>
                  <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
                  <Button type="submit" variant="primary">
                    Add order
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs className="min-w-0 grow basis-80" variant="pill" value={tab} onValueChange={setTab}>
            <TabsList more aria-label="State">
              {["All", ...STATES].map((state) => (
                <TabsTab key={state} value={state}>
                  {state}
                  <span className="font-normal text-fg-muted tabular-nums">{count(state)}</span>
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>
          <SearchField
            className="w-full sm:w-56"
            label="Search orders"
            shortcut="/"
            placeholder="Customer"
            value={search}
            onValueChange={setSearch}
          />
        </div>

        {waiting.length > 0 ? (
          <section className="rounded-card bg-fill px-4 pt-4 pb-1">
            <h2 className="text-ui-base font-medium">Waiting for approval</h2>
            <List variant="plain">{waiting.map(row)}</List>
          </section>
        ) : null}

        {rest.length > 0 ? (
          <section className="px-4">
            <h2 className="text-ui-base font-medium">Approved</h2>
            <List variant="plain">{rest.map(row)}</List>
          </section>
        ) : null}

        {visible.length === 0 ? (
          <EmptyState>
            <EmptyStateTitle as="h2">No order matches</EmptyStateTitle>
            <EmptyStateDescription>Try another name.</EmptyStateDescription>
            <EmptyStateActions>
              <Button
                onClick={() => {
                  setSearch("");
                  setTab("All");
                }}
              >
                Show all orders
              </Button>
            </EmptyStateActions>
          </EmptyState>
        ) : null}

        <AlertDialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
          <AlertDialogContent>
            <AlertDialogTitle>Remove order {removing?.id}?</AlertDialogTitle>
            <AlertDialogDescription>You cannot undo this.</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => setOrders((all) => all.filter((o) => o.id !== removing?.id))}
              >
                Remove order
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ToastProvider>
      <Orders />
    </ToastProvider>
  );
}
```

## A settings page

Not a stack of forms with a Save button each. Every setting is one row that says what it is and what it is
set to, with one control at its end, and it applies at once.

```sh
npx shadcn@latest add $(for i in button list switch dropdown-menu dialog alert-dialog text-field toast; do echo https://merino-ui.com/r/$i.json; done)
```

- Title and one sentence with the facts people open the page for, in a `max-w-3xl` column.
- Each group: a heading on the page, with a sentence only where `look.md` allows one, then its rows on one `rounded-card bg-fill` sheet.
- Text: the value is the row's second line, with a `Change` button that opens a `dialog`.
- A choice: a `ghost` button with a `dropdown-menu`. On or off: a `switch`.
- What cannot be undone is a last group of its own, on the page without a fill, with a `destructive` button
  that opens an `alert-dialog`. No red box.
- No tabs or sidebar for a page that fits in four groups.

```tsx
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/merino-ui/alert-dialog";
import { Button } from "@/components/merino-ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/merino-ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/merino-ui/dropdown-menu";
import { List, ListItem } from "@/components/merino-ui/list";
import { Switch } from "@/components/merino-ui/switch";
import { TextField } from "@/components/merino-ui/text-field";
import { ToastProvider, useToast } from "@/components/merino-ui/toast";

const LANGUAGES = ["English", "Dutch", "French"];

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      className="size-4 text-fg-subtle"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2.5">
      <h2 className="px-4 text-ui-lg font-medium">{title}</h2>
      <div className="rounded-card bg-fill px-4">
        <List variant="plain">{children}</List>
      </div>
    </section>
  );
}

function ChangeText(props: { label: string; value: string; onSave: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(props.value);

  function save(event: FormEvent) {
    event.preventDefault();
    props.onSave(text);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger aria-label={`Change ${props.label}`} render={<Button size="sm" />}>
        Change
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Change {props.label}</DialogTitle>
        <form onSubmit={save} className="grid gap-4">
          <TextField label={props.label} value={text} onValueChange={setText} />
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit" variant="primary">
              Save {props.label}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function HelpCentre() {
  const toast = useToast();
  const [title, setTitle] = useState("Harbour help");
  const [language, setLanguage] = useState("English");
  const [replies, setReplies] = useState(true);

  return (
    <div className="min-h-screen bg-bg font-sans text-fg">
      <main className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-16">
        <header className="grid gap-1.5 px-4">
          <h1 className="font-display text-ui-4xl leading-ui-title font-semibold tracking-ui-title">
            Help centre
          </h1>
          <p className="text-ui-lg text-fg-muted">
            {title} is online in {language}, and readers {replies ? "can" : "cannot"} reply.
          </p>
        </header>

        <Group title="Page">
          <ListItem
            title="Name"
            description={title}
            actions={<ChangeText label="name" value={title} onSave={setTitle} />}
          />
          <ListItem
            title="Language"
            description="Used for the headings and search."
            actions={
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Language: ${language}`}
                  render={<Button size="sm" variant="ghost" />}
                >
                  {language}
                  <Chevron />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
                    {LANGUAGES.map((name) => (
                      <DropdownMenuRadioItem key={name} value={name} closeOnClick>
                        {name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
        </Group>

        <Group title="Replies">
          <ListItem
            title="Allow replies"
            description="Readers can answer at the end of an article."
            actions={
              <Switch
                aria-label="Allow replies"
                checked={replies}
                onCheckedChange={(allowed: boolean) => {
                  setReplies(allowed);
                  toast.add({
                    title: allowed ? "Replies on" : "Replies off",
                    action: { label: "Undo", onClick: () => setReplies(!allowed) },
                  });
                }}
              />
            }
          />
        </Group>

        <section className="flex flex-wrap items-center justify-between gap-3 px-4">
          <div className="grid gap-0.5">
            <h2 className="text-ui-lg font-medium">Take the help centre offline</h2>
            <p className="text-fg-muted">Readers see an error page. You cannot undo this.</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              Delete help centre
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Delete the help centre?</AlertDialogTitle>
              <AlertDialogDescription>Every article goes with it.</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => toast.add({ title: "Help centre deleted" })}>
                  Delete help centre
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      </main>
    </div>
  );
}

export default function HelpCentrePage() {
  return (
    <ToastProvider>
      <HelpCentre />
    </ToastProvider>
  );
}
```

## A form

For making something new: an order, an invitation, a campaign.

```sh
npx shadcn@latest add $(for i in button text-field textarea choice-cards checkbox toast; do echo https://merino-ui.com/r/$i.json; done)
```

- Title, and one sentence that says what happens after sending.
- One column, `max-w-xl`, on the page itself. Each group is a heading and its fields, with space between
  groups: no cards, no rules between them.
- Up to four choices that need a word of explanation are `choice-cards`, not a select.
- One `primary` button at the end, named by what it does, with a `ghost` Cancel beside it. Show errors next
  to their field after the first try.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/merino-ui/button";
import { Checkbox } from "@/components/merino-ui/checkbox";
import { ChoiceCard, ChoiceCards } from "@/components/merino-ui/choice-cards";
import { TextField } from "@/components/merino-ui/text-field";
import { Textarea } from "@/components/merino-ui/textarea";
import { ToastProvider, useToast } from "@/components/merino-ui/toast";

function NewEvent() {
  const toast = useToast();
  const [eventName, setEventName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function send(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (eventName.trim()) toast.add({ title: "Event published", tone: "success" });
  }

  return (
    <div className="min-h-screen bg-bg font-sans text-fg">
      <main className="mx-auto grid w-full max-w-xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-16">
        <header className="grid gap-1.5">
          <h1 className="font-display text-ui-4xl leading-ui-title font-semibold tracking-ui-title">
            New event
          </h1>
          <p className="text-ui-lg text-fg-muted">Guests get an email as soon as you publish it.</p>
        </header>
        <form onSubmit={send} noValidate className="grid gap-10">
          <section className="grid gap-4">
            <h2 className="text-ui-lg font-medium">What it is</h2>
            <TextField
              label="Name"
              value={eventName}
              onValueChange={setEventName}
              error={submitted && !eventName.trim() ? "Give the event a name." : undefined}
            />
            <Textarea label="Description" rows={4} />
          </section>
          <ChoiceCards legend="Who can come" defaultValue="invited" columns={2}>
            <ChoiceCard value="invited" title="Invited only" hint="People you add." />
            <ChoiceCard value="open" title="Anyone" hint="Whoever has the link." />
          </ChoiceCards>
          <Checkbox label="Remind guests a day before" defaultChecked />
          <div className="flex gap-2">
            <Button type="submit" variant="primary">
              Publish event
            </Button>
            <Button variant="ghost">Cancel</Button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default function NewEventPage() {
  return (
    <ToastProvider>
      <NewEvent />
    </ToastProvider>
  );
}
```

## An overview

```sh
npx shadcn@latest add $(for i in button list avatar stat meter; do echo https://merino-ui.com/r/$i.json; done)
```

- Title, and one sentence that says what matters today.
- What needs the reader comes first, on a fill, each row with the button that deals with it.
- Then one number as the headline: large, with the sentence that explains it.
- The other numbers stand in one row on a single `rounded-card bg-fill` sheet, not in a card each.
- Latest records last, as an open `list`. A level against a limit is a `meter`. Charts are Pro items.

```tsx
"use client";

import { Avatar, AvatarFallback } from "@/components/merino-ui/avatar";
import { Button } from "@/components/merino-ui/button";
import { List, ListItem } from "@/components/merino-ui/list";
import { Meter } from "@/components/merino-ui/meter";
import { StatGroup, StatItem } from "@/components/merino-ui/stat";

export default function OverviewPage() {
  return (
    <div className="min-h-screen bg-bg font-sans text-fg">
      <main className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-16">
        <header className="grid gap-1.5 px-4">
          <h1 className="font-display text-ui-4xl leading-ui-title font-semibold tracking-ui-title">
            Today
          </h1>
          <p className="text-ui-lg text-fg-muted">
            Two invoices are late. Sales are up this month.
          </p>
        </header>

        <section className="rounded-card bg-fill px-4 pt-4 pb-1">
          <h2 className="font-medium">Late invoices</h2>
          <List variant="plain">
            <ListItem
              title="Harbour Studio"
              description="€1,240, 8 days late"
              actions={<Button size="sm">Send reminder</Button>}
            />
          </List>
        </section>

        <section className="grid gap-4">
          <div className="grid gap-1 px-4">
            <p className="font-display text-ui-4xl leading-ui-title font-semibold tabular-nums">
              €48,200
            </p>
            <p className="text-fg-muted">Sold this month, €5,300 more than last month.</p>
          </div>
          <div className="rounded-card bg-fill p-4">
            <StatGroup label="This month">
              <StatItem label="Orders" value="312" change="+4%" note="on last month" />
              <StatItem label="Returns" value="9" change="+2" changeTone="danger" />
              <StatItem label="Reply time" value="18 min" change="-22%" changeTone="success" />
            </StatGroup>
          </div>
          <div className="px-4">
            <Meter label="Monthly target" value={48} valueText="€48,200 of €100,000" />
          </div>
        </section>

        <section className="px-4">
          <h2 className="font-medium">Latest orders</h2>
          <List variant="plain">
            <ListItem
              media={
                <Avatar>
                  <AvatarFallback>FW</AvatarFallback>
                </Avatar>
              }
              title="Fieldwork"
              description="Order 1041, €96"
            />
          </List>
        </section>
      </main>
    </div>
  );
}
```
