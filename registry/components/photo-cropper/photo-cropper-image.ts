import { fresh, held, type PhotoCrop } from "./photo-cropper-geometry";

export interface CropPhotoOptions {
  /** Pixels on the longest side. */
  size?: number;
  /** Without one a see-through PNG or WebP stays a PNG and everything else becomes a JPG. */
  type?: "image/jpeg" | "image/png" | "image/webp";
  /** From 0 to 1, for a JPG or WebP. */
  quality?: number;
  /** The shape when there is no crop. */
  aspect?: number;
}

export type PhotoSource = File | Blob | string;

/** An address for an <img>, and what takes it back. */
export function photoAddress(source: PhotoSource): { url: string; release: () => void } {
  if (typeof source === "string") return { url: source, release: () => {} };
  const url = URL.createObjectURL(source);
  return { url, release: () => URL.revokeObjectURL(url) };
}

export const unreadable = () => new Error("This photo cannot be opened");

function load(url: string, anonymous: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    // Without it a canvas that drew another site's picture can never be read back.
    if (anonymous) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(unreadable());
    image.src = url;
  });
}

/** Whether any pixel inside the outermost one is see-through; the outermost may be softened by drawing. */
function seeThrough(context: CanvasRenderingContext2D, width: number, height: number): boolean {
  if (width < 3 || height < 3) return false;
  const { data } = context.getImageData(1, 1, width - 2, height - 2);
  for (let index = 3; index < data.length; index += 4) if (data[index]! < 250) return true;
  return false;
}

function nameOf(source: PhotoSource, type: string): string {
  const given = typeof source === "object" && "name" in source ? source.name : "";
  const base = given.replace(/\.[^.]*$/, "") || "photo";
  const extension = type === "image/jpeg" ? "jpg" : type.slice("image/".length);
  return `${base}.${extension}`;
}

/**
 * The crop as a picture file. It draws the photo straight into a canvas of the saved size: iPhones limit how
 * large a canvas may be, and a photo of many megapixels is past that limit. An <img> draws as its
 * orientation mark says, the same way the cropper showed it.
 */
export async function cropPhoto(
  source: PhotoSource,
  crop?: PhotoCrop,
  { size = 512, type, quality = 0.9, aspect = 1 }: CropPhotoOptions = {},
): Promise<File> {
  const address = photoAddress(source);
  try {
    const image = await load(address.url, typeof source === "string");
    const photo = { width: image.naturalWidth, height: image.naturalHeight };
    const part = crop ?? held(photo, aspect, fresh(photo));
    const scale = size / Math.max(part.width, part.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(part.width * scale));
    canvas.height = Math.max(1, Math.round(part.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw unreadable();
    const draw = () => {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.translate(canvas.width / 2, canvas.height / 2);
      context.rotate((part.turn * Math.PI) / 180);
      context.scale(canvas.width / part.width, canvas.height / part.height);
      context.translate(-part.x, -part.y);
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, photo.width, photo.height);
    };
    draw();
    const kind =
      type ?? (seeThrough(context, canvas.width, canvas.height) ? "image/png" : "image/jpeg");
    if (kind === "image/jpeg") {
      // A JPG holds no see-through pixels, and would turn them black.
      context.globalCompositeOperation = "destination-over";
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, kind, quality));
    // Gives the memory back at once, which Safari otherwise holds until much later.
    canvas.width = canvas.height = 0;
    if (!blob) throw unreadable();
    // A browser that cannot write a type, as Safari with WebP, writes a PNG and says so.
    return new File([blob], nameOf(source, blob.type), { type: blob.type });
  } finally {
    address.release();
  }
}
