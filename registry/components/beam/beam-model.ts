/** A point in pixels from the drawing's top left corner. */
export type BeamVector = readonly [number, number];

/** An element's box in the drawing, with the radius its corners are rounded to. */
export interface BeamBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  radius: number;
}

export interface BeamLink {
  from: string;
  to: string;
}

export type BeamShape = "curved" | "square";

export interface BeamRoute {
  /** The line as points, from the start to the end. */
  points: BeamVector[];
  start: BeamVector;
  end: BeamVector;
  /** The way the line arrives, in degrees clockwise from pointing right. */
  heading: number;
}

/** Closer than this, or overlapping, there is no room for a line. */
const MIN_GAP = 8;
/** How far each of two lines between the same elements stands from the middle. */
const APART = 7;
const CORNER = 14;

/**
 * A line leaves the side that faces the other element, so nobody sets a bend. The axis with the larger
 * gap decides. `paired` moves it to one side of travel, for a link that also runs the other way.
 */
export function route(a: BeamBox, b: BeamBox, shape: BeamShape, paired: boolean): BeamRoute | null {
  const gapX = Math.max(b.left - a.right, a.left - b.right);
  const gapY = Math.max(b.top - a.bottom, a.top - b.bottom);
  if (Math.max(gapX, gapY) < MIN_GAP) return null;

  const across = gapX >= gapY;
  const forward = across
    ? b.left + b.right > a.left + a.right
    : b.top + b.bottom > a.top + a.bottom;
  const sign = forward ? 1 : -1;
  const offset = paired ? -sign * APART : 0;
  const middleX = (box: BeamBox) => (box.left + box.right) / 2 + offset;
  const middleY = (box: BeamBox) => (box.top + box.bottom) / 2 + offset;
  const start: BeamVector = across
    ? [forward ? a.right : a.left, middleY(a)]
    : [middleX(a), forward ? a.bottom : a.top];
  const end: BeamVector = across
    ? [forward ? b.left : b.right, middleY(b)]
    : [middleX(b), forward ? b.top : b.bottom];

  // u runs along the way and w across it, so one drawing serves both axes.
  const [u0, w0] = across ? start : [start[1], start[0]];
  const [u1, w1] = across ? end : [end[1], end[0]];
  const at = (u: number, w: number): BeamVector => (across ? [u, w] : [w, u]);
  const along = u1 - u0;
  const aside = w1 - w0;
  const points: BeamVector[] = [];

  if (Math.abs(aside) < 1) points.push(start, end);
  else if (shape === "curved") {
    const c1 = u0 + along * 0.55;
    const c2 = u1 - along * 0.5;
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const q = 1 - t;
      points.push(
        at(
          q * q * q * u0 + 3 * q * q * t * c1 + 3 * q * t * t * c2 + t * t * t * u1,
          w0 + aside * (3 * q * t * t + t * t * t),
        ),
      );
    }
  } else {
    const middle = u0 + along / 2;
    const r = Math.min(CORNER, Math.abs(aside) / 2, Math.abs(along) / 2);
    const su = Math.sign(along);
    const sw = Math.sign(aside);
    points.push(at(u0, w0));
    for (let i = 0; i <= 8; i++) {
      const turn = ((i / 8) * Math.PI) / 2;
      points.push(
        at(middle - su * r + su * r * Math.sin(turn), w0 + sw * r * (1 - Math.cos(turn))),
      );
    }
    for (let i = 0; i <= 8; i++) {
      const turn = ((i / 8) * Math.PI) / 2;
      points.push(
        at(middle + su * r * (1 - Math.cos(turn)), w1 - sw * r + sw * r * Math.sin(turn)),
      );
    }
    points.push(at(u1, w1));
  }

  return {
    points,
    start,
    end,
    heading: across ? (forward ? 0 : 180) : forward ? 90 : -90,
  };
}

/** The distance along a polyline at each of its points. */
export function distances(points: readonly BeamVector[]): number[] {
  const sums = [0];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    sums.push(sums[i - 1]! + Math.hypot(x1 - x0, y1 - y0));
  }
  return sums;
}

export function pathData(points: readonly BeamVector[]): string {
  return `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`;
}

export interface BeamOutline {
  length: number;
  /** The distance round the outline, clockwise, of the point on it closest to `point`. */
  near: (point: BeamVector) => number;
  /** The points from `from` for `length` px, clockwise when `way` is 1. */
  walk: (from: number, length: number, way: 1 | -1) => BeamVector[];
}

const wrap = (value: number, length: number) => ((value % length) + length) % length;

/** The outline of an element, clockwise from its top right corner, whatever its corners. */
export function ring(box: BeamBox): BeamOutline {
  // Half a pixel out, so the light covers the edge instead of sitting inside it.
  const left = box.left - 0.5;
  const top = box.top - 0.5;
  const right = box.right + 0.5;
  const bottom = box.bottom + 0.5;
  const r = Math.min(box.radius + 0.5, (right - left) / 2, (bottom - top) / 2);
  const corners: [number, number, number][] = [
    [right - r, top + r, -90],
    [right - r, bottom - r, 0],
    [left + r, bottom - r, 90],
    [left + r, top + r, 180],
  ];
  const points: BeamVector[] = [];
  for (const [x, y, from] of corners) {
    const steps = Math.max(3, Math.ceil(r / 2));
    for (let i = 0; i <= steps; i++) {
      const angle = ((from + (90 * i) / steps) * Math.PI) / 180;
      points.push([x + r * Math.cos(angle), y + r * Math.sin(angle)]);
    }
  }
  points.push(points[0]!);
  const sums = distances(points);
  const length = sums[sums.length - 1]!;

  const at = (distance: number): BeamVector => {
    const d = wrap(distance, length);
    let i = 1;
    while (i < sums.length - 1 && sums[i]! < d) i++;
    const k = (d - sums[i - 1]!) / (sums[i]! - sums[i - 1]! || 1);
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  };

  return {
    length,
    near([px, py]) {
      let best = Infinity;
      let found = 0;
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1]!;
        const [x1, y1] = points[i]!;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const k = Math.max(
          0,
          Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1)),
        );
        const apart = Math.hypot(x0 + dx * k - px, y0 + dy * k - py);
        if (apart < best) {
          best = apart;
          found = sums[i - 1]! + (sums[i]! - sums[i - 1]!) * k;
        }
      }
      return found;
    },
    walk(from, far, way) {
      const between = points
        .slice(1)
        .map((point, i) => [wrap(way * (sums[i + 1]! - from), length), point] as const)
        .filter(([d]) => d > 0.01 && d < far - 0.01)
        .sort((a, b) => a[0] - b[0])
        .map(([, point]) => point);
      return [at(from), ...between, at(from + way * far)];
    },
  };
}

export const linkKey = (link: BeamLink) => JSON.stringify([link.from, link.to]);

/** The points a light can start at: those with no line in, or in a circle the first link's. */
export function starts(links: readonly BeamLink[]): string[] {
  const open = [...new Set(links.map((link) => link.from))].filter(
    (id) => !links.some((link) => link.to === id),
  );
  if (open.length > 0) return open;
  return links[0] ? [links[0].from] : [];
}

/**
 * The links a light takes on from `node`. Each link is used once per light, and the light goes back to
 * where it came from only when there is no other way.
 */
export function exits(
  links: readonly BeamLink[],
  node: string,
  used: ReadonlySet<string>,
  cameFrom?: string,
): BeamLink[] {
  const open = links.filter((link) => link.from === node && !used.has(linkKey(link)));
  const onward = open.filter((link) => link.to !== cameFrom);
  return onward.length > 0 ? onward : open;
}

/** Every link one light from `node` takes, in the order it reaches their ends. */
export function tour(links: readonly BeamLink[], node: string): BeamLink[] {
  const used = new Set<string>();
  const taken: BeamLink[] = [];
  const at: { node: string; cameFrom?: string }[] = [{ node }];
  for (let i = 0; i < at.length; i++) {
    const { node: here, cameFrom } = at[i]!;
    for (const link of exits(links, here, used, cameFrom)) {
      used.add(linkKey(link));
      taken.push(link);
      at.push({ node: link.to, cameFrom: here });
    }
  }
  return taken;
}
