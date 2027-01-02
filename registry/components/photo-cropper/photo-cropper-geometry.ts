/**
 * The sums of Photo cropper, all in pixels of the upright original, so a crop means the same on every screen.
 * A frame turned by `turn` over the photo must lie wholly on it: that is what keeps every corner filled.
 */

export interface PhotoCrop {
  /** The middle of the frame. */
  x: number;
  y: number;
  /** The frame's size on the photo, before it is turned. */
  width: number;
  height: number;
  /** Degrees clockwise the photo is turned. */
  turn: number;
}

export interface Photo {
  width: number;
  height: number;
}

/** What the person asked for. What is drawn is this, held inside the photo, so a zoom comes back. */
export interface Framing {
  x: number;
  y: number;
  zoom: number;
  quarter: number;
  straighten: number;
}

export interface CropPoint {
  x: number;
  y: number;
}

/** The longest side of the smallest crop, in pixels of the photo: below it a saved picture blurs. */
export const SHARP = 256;
export const STRAIGHTEN = 45;
/** The distance between the eyes and how far the frame's middle lies below them, as shares of the frame. */
const EYES = { apart: 0.2, below: 0.05, closer: 0.3 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Turns a step on the screen into a step over the photo, which lies turned by `turn` under it. */
export function toPhoto(dx: number, dy: number, turn: number): CropPoint {
  const [c, s] = [Math.cos(radians(turn)), Math.sin(radians(turn))];
  return { x: dx * c + dy * s, y: -dx * s + dy * c };
}

/** The other way: a step over the photo as it is seen on the screen. */
export const toScreen = (dx: number, dy: number, turn: number) => toPhoto(dx, dy, -turn);

const clamp = (value: number, low: number, high: number) =>
  low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value));

const turnOf = (framing: Framing) => framing.quarter * 90 + framing.straighten;

/** The widest frame of this shape that lies on the photo at this turn. */
function widest(photo: Photo, aspect: number, turn: number): number {
  const c = Math.abs(Math.cos(radians(turn)));
  const s = Math.abs(Math.sin(radians(turn)));
  return Math.min(photo.width / (c + s / aspect), photo.height / (s + c / aspect));
}

/** The frame's width at zoom 1: it covers as much of the photo as its shape allows at that quarter. */
const coverWidth = (photo: Photo, aspect: number, quarter: number) =>
  widest(photo, aspect, quarter * 90);

export function mostZoom(photo: Photo, aspect: number, maxZoom?: number): number {
  const longest = coverWidth(photo, aspect, 0) * Math.max(1, 1 / aspect);
  return Math.max(1, maxZoom ?? longest / SHARP);
}

export const fresh = (photo: Photo): Framing => ({
  x: photo.width / 2,
  y: photo.height / 2,
  zoom: 1,
  quarter: 0,
  straighten: 0,
});

/** The framing drawn and saved: the one asked for, zoomed and moved just enough to fill the frame. */
export function held(photo: Photo, aspect: number, framing: Framing): PhotoCrop {
  const turn = turnOf(framing);
  const width = Math.min(
    coverWidth(photo, aspect, framing.quarter) / Math.max(1, framing.zoom),
    widest(photo, aspect, turn),
  );
  const height = width / aspect;
  const c = Math.abs(Math.cos(radians(turn)));
  const s = Math.abs(Math.sin(radians(turn)));
  const across = (width * c + height * s) / 2;
  const down = (width * s + height * c) / 2;
  return {
    x: clamp(framing.x, across, photo.width - across),
    y: clamp(framing.y, down, photo.height - down),
    width,
    height,
    turn,
  };
}

/** How far a held crop is zoomed in, 1 being the most of the photo the frame can show unturned. */
export const zoomOf = (photo: Photo, aspect: number, quarter: number, crop: PhotoCrop) =>
  coverWidth(photo, aspect, quarter) / crop.width;

/** The framing that draws a saved crop. Its turn is read as the nearest quarter and the rest. */
export function framingOf(photo: Photo, aspect: number, crop: PhotoCrop): Framing {
  const quarter = Math.round(crop.turn / 90);
  return {
    x: crop.x,
    y: crop.y,
    zoom: coverWidth(photo, aspect, quarter) / crop.width,
    quarter,
    straighten: crop.turn - quarter * 90,
  };
}

/** A turn between -180 and 180, for a crop that is given out. */
export const wrapTurn = (turn: number) => {
  const wrapped = ((((turn + 180) % 360) + 360) % 360) - 180;
  // To a thousandth, so sums of quarters and tenths read as they are.
  return wrapped === -180 ? 180 : Math.round(wrapped * 1000) / 1000;
};

export const sameCrop = (a: PhotoCrop, b: PhotoCrop) =>
  Math.abs(a.x - b.x) < 0.01 &&
  Math.abs(a.y - b.y) < 0.01 &&
  Math.abs(a.width - b.width) < 0.01 &&
  Math.abs(a.height - b.height) < 0.01 &&
  Math.abs(wrapTurn(a.turn - b.turn)) < 0.001;

/**
 * The framing with the eyes level, in the middle and a fifth of the frame apart. `first` and `second` are
 * points of the photo, `turn` the turn they were pressed at: the eye that stood left on the screen stays left.
 */
export function levelEyes(
  photo: Photo,
  aspect: number,
  maxZoom: number,
  turn: number,
  first: CropPoint,
  second: CropPoint,
): Framing {
  const onScreen = (point: CropPoint) => toScreen(point.x, point.y, turn).x;
  const [left, right] = onScreen(first) <= onScreen(second) ? [first, second] : [second, first];
  const apart = Math.hypot(right.x - left.x, right.y - left.y);
  let level = (-Math.atan2(right.y - left.y, right.x - left.x) * 180) / Math.PI;
  while (level - turn > 180) level -= 360;
  while (level - turn < -180) level += 360;
  const quarter = Math.round(level / 90) || 0;
  const straighten = Math.round((level - quarter * 90) * 10) / 10;
  const turned = quarter * 90 + straighten;

  // The frame's middle, `share` of the frame's width below the point between the eyes.
  const middle = (width: number) => {
    const below = toPhoto(0, (EYES.below * width) / aspect, turned);
    return { x: (left.x + right.x) / 2 + below.x, y: (left.y + right.y) / 2 + below.y };
  };
  const c = Math.abs(Math.cos(radians(turned)));
  const s = Math.abs(Math.sin(radians(turned)));
  let width = apart / EYES.apart;
  // Near an edge, come closer so the face still stands in the middle, but no more than the closest allowed.
  // The middle moves as the frame narrows, so it is worked out again until both agree.
  for (let pass = 0; pass < 4; pass++) {
    const at = middle(width);
    const room = Math.max(1, Math.min(at.x, photo.width - at.x, at.y, photo.height - at.y));
    const fits = (2 * room) / Math.max(c + s / aspect, s + c / aspect);
    width = Math.min(width, Math.max(apart / EYES.closer, fits));
  }
  const cover = coverWidth(photo, aspect, quarter);
  width = Math.max(width, cover / maxZoom);
  return { ...middle(width), zoom: Math.max(1, cover / width), quarter, straighten };
}
