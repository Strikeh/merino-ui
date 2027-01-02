import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { pageWideRecipes } from "virtual:page-wide-recipes";
import { copyText } from "./copy-text";
import {
  accents,
  covers,
  densities,
  examples,
  feels,
  items,
  motions,
  radii,
  themes,
  type ItemKind,
} from "./items";
import { CoverCanvas } from "../../../registry/covers/canvas";
import lockup from "./lockup.svg?raw";
import { themeAttributes, themeSnippet } from "./theme-export";
import { AccentSwatch } from "./accent-swatch";
import { glassPictures, type GlassPicture } from "./glass-pictures";

interface View {
  item: string | null;
  /** Shows the item's cover scene, bare, instead of its demo: how the docs overview draws its tile. */
  cover: boolean;
  /** With `cover`, shows the scene the item page's drawing is read from, where the cover file has one. */
  drawing: boolean;
  /** The example or fixture to show instead of the demo, named without `.example.tsx` or `.fixture.tsx`. */
  example: string | null;
  theme: (typeof themes)[number];
  accent: (typeof accents)[number];
  motion: (typeof motions)[number];
  feel: (typeof feels)[number];
  radius: string;
  density: (typeof densities)[number];
  /** Starts overlays open, so a snapshot can capture them. */
  open: boolean;
  /** One copy of the demo per accent, each in its own themed subtree. */
  accentsView: boolean;
  /** Hides the studio chrome so a snapshot holds only the item. */
  bare: boolean;
  /** Phone shows the canvas in a 390 px frame, a real viewport, so media queries respond. */
  width: "desktop" | "phone";
  /** Glass is reached by URL only: `?surface=glass&picture=night&strength=dense&pane=1`. */
  surface: "solid" | "glass";
  strength: "clear" | "balanced" | "dense";
  picture: GlassPicture;
  /** Stands a bare demo on one glass panel, as a page would hold it. */
  pane: boolean;
}

const strengths = ["clear", "balanced", "dense"] as const;
const pictureNames = Object.keys(glassPictures) as GlassPicture[];

const defaultRadius = "10";

/** The neutral preset is shown as the library's default look. */
const accentName = (accent: (typeof accents)[number]): string =>
  accent === "neutral" ? "Default" : accent.charAt(0).toUpperCase() + accent.slice(1);

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function readView(): View {
  const q = new URLSearchParams(window.location.search);
  return {
    item: q.get("item"),
    cover: q.get("cover") === "1",
    drawing: q.get("drawing") === "1",
    example: q.get("example"),
    theme: pick(q.get("theme"), themes, "system"),
    accent: pick(q.get("accent"), accents, "neutral"),
    motion: pick(q.get("motion"), motions, "system"),
    feel: pick(q.get("feel"), feels, "calm"),
    radius: pick(q.get("radius"), radii, defaultRadius),
    density: pick(q.get("density"), densities, "compact"),
    open: q.get("open") === "1",
    accentsView: q.get("view") === "accents",
    bare: q.get("bare") === "1",
    width: pick(q.get("width"), ["desktop", "phone"] as const, "desktop"),
    surface: pick(q.get("surface"), ["solid", "glass"] as const, "solid"),
    strength: pick(q.get("strength"), strengths, "balanced"),
    picture: pick(q.get("picture"), pictureNames, "evening"),
    pane: q.get("pane") === "1",
  };
}

/** Defaults stay out of the query, so the baselines' URLs and the gallery's links stay short. */
function search(view: View): string {
  const q = new URLSearchParams();
  if (view.item) q.set("item", view.item);
  if (view.cover) q.set("cover", "1");
  if (view.drawing) q.set("drawing", "1");
  if (view.example) q.set("example", view.example);
  if (view.theme !== "system") q.set("theme", view.theme);
  if (view.accent !== "neutral") q.set("accent", view.accent);
  if (view.radius !== defaultRadius) q.set("radius", view.radius);
  if (view.density !== "compact") q.set("density", view.density);
  if (view.motion !== "system") q.set("motion", view.motion);
  if (view.feel !== "calm") q.set("feel", view.feel);
  if (view.open) q.set("open", "1");
  if (view.accentsView) q.set("view", "accents");
  if (view.bare) q.set("bare", "1");
  if (view.width !== "desktop") q.set("width", view.width);
  if (view.surface === "glass") q.set("surface", view.surface);
  if (view.strength !== "balanced") q.set("strength", view.strength);
  if (view.picture !== "evening") q.set("picture", view.picture);
  if (view.pane) q.set("pane", "1");
  return `?${q.toString()}`;
}

/** Theme switches live on <html> so portalled overlays, which mount in <body>, follow them too. */
function applyView(view: View, root: HTMLElement = document.documentElement): void {
  const set = (name: string, value: string | null): void =>
    value === null ? root.removeAttribute(name) : root.setAttribute(name, value);
  set("data-theme", view.theme === "system" ? null : view.theme);
  set("data-accent", view.accent === "neutral" ? null : view.accent);
  set("data-radius", view.radius === defaultRadius ? null : view.radius);
  set("data-density", view.density === "compact" ? null : view.density);
  set("data-motion", view.motion === "system" ? null : view.motion);
  set("data-motion-feel", view.feel === "calm" ? null : view.feel);
  const glass = view.surface === "glass";
  set("data-surface", glass ? "glass" : null);
  set("data-glass", view.strength === "balanced" ? null : view.strength);
  // On the body, which paints its own colour over whatever <html> shows.
  root.ownerDocument.body.style.background = glass
    ? `url("${glassPictures[view.picture]}") center / cover fixed`
    : "";
}

const kindLabels: Record<ItemKind, string> = {
  components: "Components",
  blocks: "Blocks",
  screens: "Screens",
  motion: "Motion",
};

const controlClass =
  "h-8 w-full rounded-[7px] border border-border-control bg-surface px-2 text-ui-sm text-fg";

function Field(props: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-ui-xs font-medium text-fg-muted">
      {props.label}
      {props.children}
    </label>
  );
}

function Select<T extends string>(props: {
  label: string;
  value: T;
  options: readonly T[];
  format?: (option: T) => string;
  onChange: (value: T) => void;
}) {
  return (
    <Field label={props.label}>
      <select
        className={controlClass}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value as T)}
      >
        {props.options.map((option) => (
          <option key={option} value={option}>
            {props.format?.(option) ?? option}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-ui-lg font-(--merino-weight-title) tracking-ui-title">{title}</h2>
      {children}
    </section>
  );
}

const revision = import.meta.env.VITE_PLAYGROUND_REVISION;
const builtAt = import.meta.env.VITE_PLAYGROUND_BUILT_AT;

/** Only the shared build sets these variables; a local `pnpm playground` run names no commit. */
function buildLabel(): string | null {
  if (!revision) return null;
  if (!builtAt) return revision;
  const time = new Date(builtAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return `${revision}, built ${time}`;
}

function Gallery({ view }: { view: View }) {
  const build = buildLabel();
  return (
    <>
      <p className="text-ui-sm text-fg-muted">
        {items.length} items{build ? ` from ${build}` : ""}. Open one to see it alone or in every
        accent.
      </p>
      {items.map((item) => (
        <section key={item.id} aria-labelledby={`item-${item.id}`} className="flex flex-col gap-3">
          <h2
            id={`item-${item.id}`}
            className="text-ui-lg font-(--merino-weight-title) tracking-ui-title"
          >
            <a className="text-accent-text underline" href={search({ ...view, item: item.id })}>
              {item.id}
            </a>
          </h2>
          <div
            className="rounded-card border border-border p-4 sm:p-6"
            data-testid={`gallery-${item.id}`}
          >
            <item.Demo />
          </div>
        </section>
      ))}
    </>
  );
}

function CopyTheme({ view }: { view: View }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    await copyText(themeSnippet(view));
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="h-8 rounded-[7px] border border-border-control bg-surface px-3 text-ui-sm font-medium text-fg hover:bg-surface-hover"
    >
      {copied ? "Copied" : "Copy theme"}
    </button>
  );
}

function ItemList({ view, onPick }: { view: View; onPick: (item: string | null) => void }) {
  const [filter, setFilter] = useState("");
  const needle = filter.trim().toLowerCase();
  const matches = items.filter((item) => item.id.includes(needle));
  const row = (active: boolean) =>
    `flex h-8 w-full items-center rounded-[7px] px-2.5 text-left text-ui-sm ${
      active
        ? "bg-surface-active font-medium text-fg"
        : "text-fg-muted hover:bg-surface-hover hover:text-fg"
    }`;
  return (
    <nav aria-label="Items" className="flex min-h-0 flex-1 flex-col gap-3">
      <input
        type="search"
        aria-label="Filter items"
        placeholder={`Filter ${items.length} items`}
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        className={`${controlClass} appearance-none placeholder:text-fg-subtle`}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
        {needle === "" ? (
          <button
            type="button"
            className={row(view.item === null)}
            aria-current={view.item === null ? "page" : undefined}
            onClick={() => onPick(null)}
          >
            All items
          </button>
        ) : null}
        {(Object.keys(kindLabels) as ItemKind[]).map((kind) => {
          const group = matches.filter((item) => item.kind === kind);
          return group.length === 0 ? null : (
            <div key={kind} className="flex flex-col gap-0.5">
              <p className="px-2.5 pb-1 text-ui-xs font-medium tracking-wide text-fg-subtle uppercase">
                {kindLabels[kind]}
              </p>
              {group.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={row(view.item === item.id)}
                  aria-current={view.item === item.id ? "page" : undefined}
                  onClick={() => onPick(item.id)}
                >
                  {item.id}
                </button>
              ))}
            </div>
          );
        })}
        {matches.length === 0 ? (
          <p className="px-2.5 text-ui-sm text-fg-muted">No item matches “{filter}”.</p>
        ) : null}
      </div>
    </nav>
  );
}

function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: Array<[T, string]>;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={props.label}
      className="flex rounded-[8px] border border-border bg-surface p-0.5"
    >
      {props.options.map(([value, text]) => (
        <button
          key={value}
          type="button"
          aria-pressed={props.value === value}
          onClick={() => props.onChange(value)}
          className={`h-7 rounded-[6px] px-3 text-ui-sm ${
            props.value === value
              ? "bg-surface-active font-medium text-fg"
              : "text-fg-muted hover:text-fg"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** The phone frame is an iframe, so the item's own media queries see a 390 px viewport. */
function PhoneFrame({ view }: { view: View }) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Fixed at mount: the child applies the theme from its own URL after load, so a later sync alone would be overwritten.
  const [src] = useState(() => search({ ...view, bare: true, width: "desktop" }));
  const sync = () => {
    const root = frame.current?.contentDocument?.documentElement;
    if (root) applyView(view, root);
  };
  useEffect(sync);
  return (
    <iframe
      ref={frame}
      title="Phone preview, 390 px wide"
      src={src}
      onLoad={sync}
      className="h-full min-h-[640px] w-[390px] max-w-full rounded-[28px] border border-border-strong bg-bg shadow-ui-lg"
    />
  );
}

export function App() {
  const [view, setView] = useState(readView);
  useLayoutEffect(() => {
    applyView(view);
    window.history.replaceState(null, "", search(view));
    document.documentElement.dataset["ready"] = "true";
  }, [view]);
  useEffect(() => {
    const onPop = () => setView(readView());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const update = (patch: Partial<View>) => setView((current) => ({ ...current, ...patch }));
  const current = items.find((item) => item.id === view.item);
  const cover = view.item && view.cover ? covers[view.item] : undefined;

  const Example = examples[`${view.item}/${view.example}`];

  const demo =
    current === undefined ? (
      <Gallery view={view} />
    ) : view.accentsView ? (
      accents.map((accent) => (
        <div key={accent} data-accent={accent} data-testid={`accent-${accent}`}>
          <Section title={accentName(accent)}>
            <current.Demo open={view.open} />
          </Section>
        </div>
      ))
    ) : view.example === null ? (
      <current.Demo open={view.open} />
    ) : Example ? (
      <Example />
    ) : (
      // Not the demo: a test that asks for a name that is gone would pass on it.
      <p>{`${current.id} has no example named ${view.example}.`}</p>
    );
  const pageWideCss = current && pageWideRecipes[current.id];
  const stage = (
    <>
      {pageWideCss ? <style>{pageWideCss}</style> : null}
      {demo}
    </>
  );

  if (cover) {
    return (
      <>
        {pageWideCss ? <style>{pageWideCss}</style> : null}
        <CoverCanvas
          Scene={(view.drawing && cover.Drawing) || cover.Scene}
          {...(cover.width ? { width: cover.width } : {})}
        />
      </>
    );
  }
  if (view.bare) {
    return (
      <div className={`min-h-dvh text-fg ${view.surface === "glass" ? "" : "bg-bg"}`}>
        <main className="flex flex-col gap-8 p-4 sm:p-8" data-testid="stage">
          {view.pane ? (
            <div data-pane="" className="rounded-card border border-hairline bg-surface p-4 sm:p-6">
              {stage}
            </div>
          ) : (
            stage
          )}
        </main>
      </div>
    );
  }

  const phone = view.width === "phone";
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg lg:h-dvh lg:flex-row lg:overflow-hidden">
      <aside className="flex w-full shrink-0 flex-col gap-4 border-b border-border bg-surface p-4 lg:h-full lg:w-64 lg:border-r lg:border-b-0">
        <div className="flex items-center gap-2.5">
          {/* Inlined, not an <img>, so the wordmark takes this page's text colour in both themes. */}
          <span
            className="shrink-0 [&>svg]:h-6 [&>svg]:w-auto"
            dangerouslySetInnerHTML={{ __html: lockup }}
          />
          <strong className="font-(--merino-weight-title) tracking-ui-title text-fg-muted">
            Studio
          </strong>
        </div>
        <div className="flex max-h-72 min-h-0 flex-1 flex-col lg:max-h-none">
          <ItemList
            view={view}
            onPick={(item) => update({ item, example: null, accentsView: false })}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          <p className="text-ui-sm text-fg-muted">
            <span className="font-medium text-fg">{view.item ?? "All items"}</span>
            {view.item ? ` · ${current?.kind ?? ""}` : ` · ${items.length} items`}
          </p>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-ui-sm text-fg-muted">
              <input
                type="checkbox"
                checked={view.accentsView}
                disabled={current === undefined}
                onChange={(event) => update({ accentsView: event.target.checked })}
              />
              Every accent
            </label>
            <Segmented
              label="Canvas width"
              value={view.width}
              options={[
                ["desktop", "Desktop"],
                ["phone", "Phone"],
              ]}
              onChange={(width) => update({ width })}
            />
          </div>
        </div>
        <div
          className="min-h-[480px] flex-1 overflow-auto bg-surface-sunken p-4 sm:p-6"
          style={{
            backgroundImage:
              "radial-gradient(circle, color-mix(in oklch, var(--merino-fg) 14%, transparent) 1px, transparent 1.5px)",
            backgroundSize: "20px 20px",
          }}
        >
          {phone ? (
            <div className="flex h-full justify-center">
              <PhoneFrame key={`${view.item}|${view.accentsView}|${view.open}`} view={view} />
            </div>
          ) : (
            <main
              className="mx-auto flex max-w-5xl flex-col gap-8 rounded-[12px] border border-border bg-bg p-4 shadow-ui-sm sm:p-8"
              data-testid="stage"
            >
              {stage}
            </main>
          )}
        </div>
      </div>

      <aside
        aria-label="Theme panel"
        className="flex w-full shrink-0 flex-col gap-5 overflow-y-auto border-t border-border bg-surface p-4 lg:h-full lg:w-72 lg:border-t-0 lg:border-l"
      >
        <h2 className="text-ui-sm font-semibold">Theme</h2>
        <div className="flex flex-col gap-3">
          <Select
            label="Theme"
            value={view.theme}
            options={themes}
            onChange={(theme) => update({ theme })}
          />
          <Select
            label="Accent"
            value={view.accent}
            options={accents}
            format={accentName}
            onChange={(accent) => update({ accent })}
          />
          <div role="group" aria-label="Pick an accent" className="grid grid-cols-5 gap-y-2">
            {accents.map((accent) => (
              <button
                key={accent}
                type="button"
                aria-label={`Use ${accentName(accent)}`}
                aria-pressed={view.accent === accent}
                onClick={() => update({ accent })}
                className="group flex flex-col items-center gap-1 text-ui-xs text-fg-muted aria-pressed:font-medium aria-pressed:text-fg"
              >
                <AccentSwatch
                  accent={accent}
                  className="size-6 rounded-full ring-offset-2 ring-offset-surface group-aria-pressed:ring-2 group-aria-pressed:ring-fg"
                />
                {accentName(accent)}
              </button>
            ))}
          </div>
          <Select
            label="Radius"
            value={view.radius}
            options={radii}
            format={(radius) => `${radius} px`}
            onChange={(radius) => update({ radius })}
          />
          <Select
            label="Density"
            value={view.density}
            options={densities}
            onChange={(density) => update({ density })}
          />
          <Select
            label="Motion"
            value={view.motion}
            options={motions}
            onChange={(motion) => update({ motion })}
          />
          <Select
            label="Motion feel"
            value={view.feel}
            options={feels}
            onChange={(feel) => update({ feel })}
          />
        </div>

        <section aria-labelledby="your-theme" className="flex flex-col gap-3">
          <h2 id="your-theme" className="text-ui-sm font-semibold">
            Your theme
          </h2>
          <dl className="flex flex-col rounded-[8px] border border-border bg-surface-sunken font-mono text-ui-xs">
            {themeAttributes(view).map(([name, value, isDefault]) => (
              <div
                key={name}
                className="flex items-center justify-between gap-3 border-b border-border px-3 py-1.5 last:border-b-0"
              >
                <dt className="whitespace-nowrap text-fg-muted">{name}</dt>
                <dd
                  className={`text-right whitespace-nowrap ${isDefault ? "text-fg-subtle" : "text-fg"}`}
                >
                  {isDefault ? `${value} (default)` : value}
                </dd>
              </div>
            ))}
          </dl>
          <code
            data-testid="theme-snippet"
            className="rounded-[8px] border border-border bg-surface-sunken px-3 py-2 font-mono text-ui-xs break-words text-fg"
          >
            {themeSnippet(view)}
          </code>
          <CopyTheme view={view} />
        </section>
      </aside>
    </div>
  );
}
