import {
  distances,
  exits,
  linkKey,
  pathData,
  ring,
  route,
  starts,
  tour,
  type BeamLink,
  type BeamShape,
  type BeamBox,
  type BeamOutline,
  type BeamRoute,
  type BeamVector,
} from "./beam-model";

export type BeamPace = "calm" | "brisk";

export interface DrawingOptions {
  links: readonly BeamLink[];
  shape: BeamShape;
  pace: BeamPace;
  every: number | false;
  paused: boolean;
  onArrive: (id: string) => void;
  /** Told when less motion stops all travel, and when it starts again. */
  onStill: (still: boolean) => void;
}

/** Pixels a light covers in one --merino-spring-layout, about 300 and 520 px a second. */
const PACE = { calm: 82, brisk: 141 };
/** The longest a light takes round one side of an element, in springs. */
const SIDE = 2.3;
const TAIL = 110;
/** A fading tail is this many strokes on top of one another, each longer than the next. */
const STEPS = 18;
const MOST_LIGHTS = 12;
/** How long a route that lights at once stays. */
const HOLD_MS = 1500;
const FIRST_LIGHT_MS = 250;
const SVG = "http://www.w3.org/2000/svg";

const lineClass =
  "fill-none stroke-(--merino-beam-line,var(--merino-border-strong)) stroke-[1.5px] contrast-more:stroke-(--merino-border-control) forced-colors:stroke-[CanvasText]";
const arrowClass =
  "fill-none stroke-(--merino-beam-line,var(--merino-fg-muted)) stroke-[1.75px] opacity-0 group-data-rest/beam:opacity-100 forced-colors:stroke-[CanvasText]";
const lightClass =
  "fill-none stroke-(--merino-beam-light,var(--merino-track-on)) forced-colors:stroke-[Highlight]";
const routeClass =
  "fill-none stroke-(--merino-beam-light,var(--merino-track-on)) stroke-[2.25px] forced-colors:stroke-[Highlight]";

/** One light, from the moment it is sent until the last of its parts is gone. */
interface Run {
  used: Set<string>;
}

interface Leg {
  run: Run;
  /** The line or outline it runs along now; null once an element it needs is gone. */
  geometry: () => BeamVector[] | null;
  /** Pixels a millisecond, worked out again when the pace changes. */
  speed: () => number;
  head: number;
  length: number;
  strokes: SVGPathElement[];
  calls: { at: () => number; then: (over: number) => void }[];
}

interface Drawn {
  link: BeamLink;
  route: BeamRoute;
  line: SVGPathElement;
  arrow: SVGPathElement;
}

const svgPath = (slot: string, className: string) => {
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("data-slot", slot);
  path.setAttribute("class", className);
  path.setAttribute("stroke-linecap", slot === "beam-arrow" ? "round" : "butt");
  path.setAttribute("stroke-linejoin", "round");
  return path;
};

const set = (element: Element, name: string, value: string) => {
  // Writing what is there already would wake every observer of the page for nothing.
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

/** "272ms linear(…)" holds the spring's time first; less motion writes it as 0ms. */
function springTime(element: Element): number {
  const [time = ""] = getComputedStyle(element)
    .getPropertyValue("--merino-spring-layout")
    .trim()
    .split(/\s/);
  const amount = Number.parseFloat(time);
  if (!Number.isFinite(amount)) return 0;
  return time.endsWith("ms") ? amount : amount * 1000;
}

/**
 * The lines and lights of one Beam, written straight to its SVG so React renders nothing per frame.
 * One animation frame loop moves every light and stops while nothing can be seen.
 */
export function createBeamDrawing(root: HTMLElement, svg: SVGSVGElement, initial: DrawingOptions) {
  const [lines, lights] = [svg.children[0]!, svg.children[1]!];
  let options = initial;
  let points: ReadonlyMap<string, Element> = new Map();
  const boxes = new Map<string, BeamBox>();
  const rings = new Map<string, BeamOutline>();
  const drawn = new Map<string, Drawn>();
  const warned = new Set<string>();
  let legs: Leg[] = [];
  let flash: SVGPathElement[] = [];
  let hold: ReturnType<typeof setTimeout> | undefined;
  let spring = 0;
  let turn = 0;
  let wait = FIRST_LIGHT_MS;
  let frame = 0;
  let last = 0;
  let seen = true;

  const still = () => spring <= 0;
  const drawnLinks = () => [...drawn.values()].map((each) => each.link);
  const speed = () => PACE[options.pace] / spring;
  const around = (length: number, share = 1) => Math.max(speed(), length / (spring * SIDE * share));

  function ringOf(id: string): BeamOutline | null {
    let found = rings.get(id);
    const box = boxes.get(id);
    if (!found && box) rings.set(id, (found = ring(box)));
    return found ?? null;
  }

  function readBoxes() {
    const origin = root.getBoundingClientRect();
    // A scaled ancestor shrinks what is measured but not the units the SVG draws in.
    const scale = root.offsetWidth ? origin.width / root.offsetWidth || 1 : 1;
    const left = origin.left + root.clientLeft * scale;
    const top = origin.top + root.clientTop * scale;
    boxes.clear();
    rings.clear();
    for (const [id, element] of points) {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const corner = getComputedStyle(element).borderTopLeftRadius;
      const radius = Number.parseFloat(corner) || 0;
      boxes.set(id, {
        left: (rect.left - left) / scale,
        top: (rect.top - top) / scale,
        right: (rect.right - left) / scale,
        bottom: (rect.bottom - top) / scale,
        radius: corner.endsWith("%") ? (radius * rect.width) / scale / 100 : radius,
      });
    }
  }

  function drawLines() {
    const wanted = new Map<string, { link: BeamLink; route: BeamRoute }>();
    for (const link of options.links) {
      const missing = [link.from, link.to].filter((id) => !points.has(id));
      if (missing.length > 0) {
        const key = linkKey(link);
        // Before any point has registered, every link would look like a mistake.
        if (process.env.NODE_ENV !== "production" && points.size > 0 && !warned.has(key)) {
          warned.add(key);
          console.warn(
            `Beam: no BeamPoint has the id "${missing[0]}", so the link from "${link.from}" to "${link.to}" draws nothing.`,
          );
        }
        continue;
      }
      const a = boxes.get(link.from);
      const b = boxes.get(link.to);
      const paired = options.links.some(
        (other) => other.from === link.to && other.to === link.from,
      );
      const found = a && b ? route(a, b, options.shape, paired) : null;
      if (found) wanted.set(linkKey(link), { link, route: found });
    }
    for (const [key, each] of drawn) {
      if (wanted.has(key)) continue;
      each.line.remove();
      each.arrow.remove();
      drawn.delete(key);
    }
    for (const [key, { link, route: found }] of wanted) {
      let each = drawn.get(key);
      if (!each) {
        each = {
          link,
          route: found,
          line: svgPath("beam-line", lineClass),
          arrow: svgPath("beam-arrow", arrowClass),
        };
        set(each.line, "data-from", link.from);
        set(each.line, "data-to", link.to);
        set(each.arrow, "d", "M-6 -4.2L-1.5 0L-6 4.2");
        lines.append(each.line, each.arrow);
        drawn.set(key, each);
      }
      each.route = found;
      set(each.line, "d", pathData(found.points));
      set(each.arrow, "transform", `translate(${found.end.join(" ")}) rotate(${found.heading})`);
    }
  }

  function shape(leg: Leg): boolean {
    const along = leg.geometry();
    if (!along) return false;
    const sums = distances(along);
    leg.length = sums[sums.length - 1] || 0.01;
    const d = pathData(along);
    for (const stroke of leg.strokes) set(stroke, "d", d);
    return true;
  }

  function paint(leg: Leg) {
    leg.strokes.forEach((stroke, i) => {
      const tail = TAIL * (1 - i / STEPS) ** 1.25;
      const from = Math.max(0, leg.head - tail);
      const to = Math.min(leg.length, leg.head);
      if (to - from < 0.05) return set(stroke, "visibility", "hidden");
      set(stroke, "visibility", "visible");
      set(stroke, "stroke-dasharray", `${(to - from).toFixed(2)} ${(leg.length + 20).toFixed(1)}`);
      set(stroke, "stroke-dashoffset", (-from).toFixed(2));
    });
  }

  function drop(leg: Leg) {
    for (const stroke of leg.strokes) stroke.remove();
  }

  function addLeg(run: Run, geometry: Leg["geometry"], pace: Leg["speed"], head = 0): Leg {
    const strokes = Array.from({ length: STEPS }, (_, i) => {
      const stroke = svgPath("beam-light", lightClass);
      stroke.setAttribute("stroke-width", (1.4 + (1.1 * i) / STEPS).toFixed(2));
      stroke.setAttribute("stroke-opacity", "0.15");
      stroke.setAttribute("visibility", "hidden");
      return stroke;
    });
    const leg: Leg = { run, geometry, speed: pace, head, length: 0.01, strokes, calls: [] };
    if (!shape(leg)) return leg;
    lights.append(...strokes);
    legs.push(leg);
    return leg;
  }

  function go(link: BeamLink, run: Run, over: number) {
    const key = linkKey(link);
    run.used.add(key);
    const leg = addLeg(run, () => drawn.get(key)?.route.points ?? null, speed, over);
    leg.calls.push({ at: () => leg.length, then: (past) => arrive(link, run, past) });
  }

  /** Round the element on both sides, and on along each line the light passes. */
  function arrive(link: BeamLink, run: Run, over: number) {
    options.onArrive(link.to);
    const key = linkKey(link);
    const node = link.to;
    const out = exits(drawnLinks(), node, run.used, link.from);
    const entry = () => {
      const around = ringOf(node);
      const end = drawn.get(key)?.route.end;
      return around && end ? { around, at: around.near(end) } : null;
    };
    /** Clockwise from where the light came in to where `next` leaves. */
    const reach = (next: BeamLink) => {
      const found = entry();
      const start = drawn.get(linkKey(next))?.route.start;
      if (!found || !start) return 0;
      const { length, near } = found.around;
      return (((near(start) - found.at) % length) + length) % length;
    };

    const back = out.length === 1 && out[0]!.to === link.from ? out[0]! : null;
    if (back) {
      // There is no other way, so it goes the long way round the element and returns.
      run.used.add(linkKey(back));
      const way = reach(back) > (entry()?.around.length ?? 0) / 2 ? 1 : -1;
      const leg = addLeg(
        run,
        () => {
          const found = entry();
          if (!found) return null;
          const d = reach(back);
          return found.around.walk(found.at, way > 0 ? d : found.around.length - d, way);
        },
        () => around(entry()?.around.length ?? 0, 1.7),
        over,
      );
      leg.calls.push({ at: () => leg.length, then: (past) => go(back, run, past) });
      return;
    }

    const half = (way: 1 | -1) =>
      addLeg(
        run,
        () => {
          const found = entry();
          return found ? found.around.walk(found.at, found.around.length / 2, way) : null;
        },
        () => around((entry()?.around.length ?? 0) / 2),
        over,
      );
    const clockwise = half(1);
    half(-1);
    for (const next of out) {
      run.used.add(linkKey(next));
      clockwise.calls.push({
        at: () => {
          const d = reach(next);
          return Math.min(d, (entry()?.around.length ?? d) - d) - 0.01;
        },
        then: (past) => go(next, run, past),
      });
    }
  }

  /** The light leaves its first element from the far side and gathers where the first line starts. */
  function leave(node: string, run: Run) {
    const first = linkKey(exits(drawnLinks(), node, run.used)[0]!);
    const half = (way: 1 | -1) =>
      addLeg(
        run,
        () => {
          const around = ringOf(node);
          const start = drawn.get(first)?.route.start;
          if (!around || !start) return null;
          return around.walk(around.near(start) + around.length / 2, around.length / 2, way);
        },
        () => around((ringOf(node)?.length ?? 0) / 2),
      );
    const clockwise = half(1);
    half(-1);
    clockwise.calls.push({
      at: () => clockwise.length,
      then: (past) => {
        for (const next of exits(drawnLinks(), node, run.used)) go(next, run, past);
      },
    });
  }

  function clearFlash() {
    clearTimeout(hold);
    for (const path of flash) path.remove();
    flash = [];
  }

  /** Nothing may travel: the whole way lights at once, stands, and goes. */
  function lightWhole(node: string, taken: readonly BeamLink[]) {
    clearFlash();
    const add = (along: BeamVector[]) => {
      const path = svgPath("beam-route", routeClass);
      path.setAttribute("d", pathData(along));
      flash.push(path);
      lights.append(path);
    };
    for (const link of taken) add(drawn.get(linkKey(link))!.route.points);
    for (const id of new Set([node, ...taken.map((link) => link.to)])) {
      const around = ringOf(id);
      if (around) add(around.walk(0, around.length, 1));
    }
    hold = setTimeout(clearFlash, HOLD_MS);
  }

  function clearLegs() {
    legs.forEach(drop);
    legs = [];
  }

  const looping = () => options.every !== false && drawn.size > 0;
  const moving = () =>
    !still() && !options.paused && seen && !document.hidden && (looping() || legs.length > 0);

  function rest() {
    const resting = still() || options.paused || (options.every === false && legs.length === 0);
    svg.toggleAttribute("data-rest", resting);
  }

  function run() {
    rest();
    if (moving()) {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function send(from?: string) {
    const links = drawnLinks();
    let node = from;
    if (node === undefined) {
      const open = starts(links);
      node = open[turn++ % open.length];
    }
    if (node === undefined || exits(links, node, new Set()).length === 0) return;
    const arriveAll = () => {
      const taken = tour(links, node);
      for (const link of taken) options.onArrive(link.to);
      return taken;
    };
    if (still() || options.paused) return lightWhole(node, arriveAll());
    // Out of view nothing moves, and past the most the drawing holds a light would only blur the
    // rest. Its arrivals still happened.
    if (!seen || document.hidden || new Set(legs.map((leg) => leg.run)).size >= MOST_LIGHTS) {
      arriveAll();
      return;
    }
    leave(node, { used: new Set() });
    run();
  }

  function tick(now: number) {
    frame = 0;
    const passed = Math.min(50, now - last);
    last = now;
    // Every box is read before anything is written, so a moving element keeps its line.
    if (legs.length > 0) measure();
    if (options.every !== false && (wait -= passed) <= 0) {
      wait = options.every;
      send();
    }
    for (const leg of [...legs]) {
      leg.head += leg.speed() * passed;
      leg.calls = leg.calls.filter((call) => {
        const over = leg.head - call.at();
        if (over < 0) return true;
        call.then(over);
        return false;
      });
    }
    legs = legs.filter((leg) => {
      if (leg.head - TAIL < leg.length) return true;
      drop(leg);
      return false;
    });
    legs.forEach(paint);
    if (moving() && !frame) frame = requestAnimationFrame(tick);
    rest();
  }

  function measure() {
    spring = springTime(root);
    options.onStill(still());
    readBoxes();
    drawLines();
    if (still()) clearLegs();
    // A light on its way keeps its share of the line it is on.
    legs = legs.filter((leg) => {
      const before = leg.length;
      if (!shape(leg)) {
        drop(leg);
        return false;
      }
      leg.head *= leg.length / before;
      return true;
    });
    legs.forEach(paint);
    svg.toggleAttribute("data-measured", true);
  }

  const refresh = () => {
    measure();
    run();
  };

  const resize = typeof ResizeObserver === "function" ? new ResizeObserver(refresh) : null;
  const inside = new MutationObserver((records) => {
    if (records.some((record) => !svg.contains(record.target))) refresh();
  });
  inside.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
  const page = new MutationObserver(refresh);
  page.observe(root.ownerDocument.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ["dir", "data-motion", "data-motion-feel"],
  });
  const view =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver((entries) => {
          seen = entries[entries.length - 1]!.isIntersecting;
          run();
        })
      : null;
  view?.observe(root);
  document.addEventListener("visibilitychange", run);
  root.addEventListener("transitionend", refresh);
  root.addEventListener("animationend", refresh);
  let destroyed = false;
  void document.fonts?.ready.then(() => {
    if (!destroyed) refresh();
  });

  return {
    setPoints(next: ReadonlyMap<string, Element>) {
      points = next;
      resize?.disconnect();
      resize?.observe(root);
      for (const element of next.values()) resize?.observe(element);
      refresh();
    },
    update(next: DrawingOptions) {
      if (next.every !== false && next.every !== options.every) wait = Math.min(wait, next.every);
      options = next;
      refresh();
    },
    refresh,
    send,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      frame = 0;
      clearFlash();
      clearLegs();
      lines.replaceChildren();
      drawn.clear();
      resize?.disconnect();
      view?.disconnect();
      inside.disconnect();
      page.disconnect();
      document.removeEventListener("visibilitychange", run);
      root.removeEventListener("transitionend", refresh);
      root.removeEventListener("animationend", refresh);
    },
  };
}
