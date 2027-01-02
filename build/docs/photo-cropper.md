# Photo cropper

> Move, zoom, turn and straighten a photo inside a round or square frame, or press both eyes and let it level, centre and size itself.

Item `photo-cropper`, kind component, category `forms`, free (MIT).

## When to use

- Cutting a profile photo to a round or square before it is uploaded.
- Framing a team logo, a cover or any picture with one fixed shape.
- Letting a person straighten a crooked photo without leaving your page.

## When not to use

- Looking closer at a picture without changing it; use Loupe.
- A free-form box, filters or mirroring; this keeps one shape.
- Choosing or uploading a file; this only frames one you already have.

## Install

```sh
npx shadcn@latest add @merino-ui/photo-cropper
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/photo-cropper.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `button`, `icon-button`, `slider`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { useState } from "react";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "@/components/merino-ui/photo-cropper";

export function ProfilePhoto({ file, onSave }: { file: File; onSave: (photo: File) => void }) {
  const [crop, setCrop] = useState<PhotoCrop>();
  return (
    <>
      <PhotoCropper src={file} onCropChange={setCrop} />
      <button type="button" onClick={() => void cropPhoto(file, crop).then(onSave)}>
        Save photo
      </button>
    </>
  );
}
```

## Examples

### Profile photo

In a dialog: frame the photo, save it, and see it on an Avatar. The person is invented and the picture made with AI.

Also needs `avatar`, `dialog`: `npx shadcn@latest add @merino-ui/avatar @merino-ui/dialog`.

```tsx
"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/merino-ui/avatar";
import { Button } from "@/components/merino-ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/merino-ui/dialog";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "@/components/merino-ui/photo-cropper";

const PHOTO = new URL("./pictures/harbour.webp", import.meta.url).href;

export function Example() {
  const [open, setOpen] = useState(false);
  const [crop, setCrop] = useState<PhotoCrop>();
  const [saved, setSaved] = useState<{ crop: PhotoCrop; url: string }>();

  const savePhoto = async () => {
    const file = await cropPhoto(PHOTO, crop);
    if (saved) URL.revokeObjectURL(saved.url);
    setSaved({ crop: crop!, url: URL.createObjectURL(file) });
    setOpen(false);
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar size="xl">
        {saved ? <AvatarImage src={saved.url} alt="Lena Duarte" /> : null}
        <AvatarFallback>LD</AvatarFallback>
      </Avatar>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button />}>{saved ? "Change photo" : "Choose photo"}</DialogTrigger>
        <DialogContent>
          <DialogTitle>Frame your photo</DialogTitle>
          <PhotoCropper src={PHOTO} defaultCrop={saved?.crop} onCropChange={setCrop} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => void savePhoto()}>
              Save photo
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

### Team logo

A square frame that keeps the see-through parts, so the file stays a PNG.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "@/components/merino-ui/photo-cropper";

const LOGO = new URL("./pictures/harbour-walks-logo.webp", import.meta.url).href;

export function Example() {
  const [crop, setCrop] = useState<PhotoCrop>();
  const [made, setMade] = useState<{ url: string; type: string }>();

  const saveLogo = async () => {
    const file = await cropPhoto(LOGO, crop, { size: 256 });
    if (made) URL.revokeObjectURL(made.url);
    setMade({ url: URL.createObjectURL(file), type: file.type });
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <PhotoCropper
        src={LOGO}
        shape="square"
        eyes={false}
        straighten={false}
        onCropChange={setCrop}
      />
      <div className="flex items-center gap-3">
        <Button onClick={() => void saveLogo()}>Use as team logo</Button>
        {made ? (
          <>
            <img src={made.url} alt="The logo as saved" className="size-12" />
            <span className="text-ui-sm text-fg-muted">{made.type}</span>
          </>
        ) : null}
      </div>
    </div>
  );
}
```

### Cover

A frame three times as wide as it is high, without the eyes.

```tsx
"use client";

import { useState } from "react";
import { PhotoCropper, type PhotoCrop } from "@/components/merino-ui/photo-cropper";

const PHOTO = new URL("./pictures/harbour.webp", import.meta.url).href;

export function Example() {
  const [crop, setCrop] = useState<PhotoCrop>();
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <PhotoCropper src={PHOTO} aspect={3} shape="square" eyes={false} onCropChange={setCrop} />
      <p className="text-ui-sm text-fg-muted tabular-nums">
        {crop
          ? `${Math.round(crop.width)} by ${Math.round(crop.height)} pixels of the photo`
          : "Opening the photo"}
      </p>
    </div>
  );
}
```

### On the page

Without a dialog, with a photo of your own and the dark surround. The wheel zooms once the photo was pressed.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "@/components/merino-ui/photo-cropper";

const SAMPLE = new URL("./pictures/harbour.webp", import.meta.url).href;

export function Example() {
  const [photo, setPhoto] = useState<File | string>(SAMPLE);
  const [crop, setCrop] = useState<PhotoCrop>();
  const [result, setResult] = useState("");

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <label className="text-ui-sm text-fg-muted">
        Your own photo
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              setPhoto(file);
              setResult("");
            }
          }}
          className="mt-1 block w-full max-w-full pointer-coarse:min-h-(--merino-hit-min)"
        />
      </label>
      <PhotoCropper src={photo} surround="dark" onCropChange={setCrop} />
      <Button
        onClick={() =>
          void cropPhoto(photo, crop).then((file) =>
            setResult(`${file.name}, ${Math.round(file.size / 1024)} KB`),
          )
        }
      >
        Make the file
      </Button>
      <p role="status" className="text-ui-sm text-fg-muted">
        {result}
      </p>
    </div>
  );
}
```

### Open again

A saved crop opens where it was left.

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/merino-ui/button";
import { PhotoCropper, type PhotoCrop } from "@/components/merino-ui/photo-cropper";

const PHOTO = new URL("./pictures/harbour.webp", import.meta.url).href;

/** A crop as it came back from your server. */
const stored: PhotoCrop = { x: 1320, y: 330, width: 640, height: 640, turn: -13.2 };

export function Example() {
  const [crop, setCrop] = useState(stored);
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <PhotoCropper src={PHOTO} crop={crop} onCropChange={setCrop} />
      <Button onClick={() => setCrop(stored)}>Back to the saved crop</Button>
    </div>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `src` | `File \| Blob \| string` |  | The photo: a chosen file, a Blob or an address. An address on another site needs CORS for cropPhoto to read it. |
| `shape` | `"circle" \| "square"` | `"circle"` | The frame's shape. The saved picture is always a rectangle; a circle shows what a round avatar will keep. |
| `aspect` | `number` | `1` | The frame's width for one of height. |
| `surround` | `"fade" \| "dark"` | `"fade"` | What lies over the photo outside the frame. |
| `crop` | `PhotoCrop` |  | The crop, controlled: { x, y, width, height, turn }, the middle and size in pixels of the upright original and degrees clockwise. Pair with onCropChange. |
| `defaultCrop` | `PhotoCrop` |  | Where the first photo opens when uncontrolled, such as a saved crop. |
| `onCropChange` | `(crop: PhotoCrop) => void` |  | Called once the photo has loaded and then with every change. |
| `onCropCommit` | `(crop: PhotoCrop) => void` |  | Called when a drag, a key or a press is done. |
| `maxZoom` | `number` |  | The closest zoom, 1 being all the frame can show. Without it zoom stops at 256 px of the photo. |
| `eyes` | `boolean` | `true` | Offers Line up the eyes. Turn it off for logos and covers. |
| `straighten` | `boolean` | `true` | Shows the ruler that straightens up to 45 degrees either way. |
| `disabled` | `boolean` | `false` | Ignores pointer and keyboard. |
| `onError` | `(error: Error) => void` |  | Called when the photo cannot be opened, such as a HEIC file outside Safari. |
| `labels` | `Partial<PhotoCropperLabels>` |  | Every line it writes or says. photoCropperLabels holds the English ones. |
| `container` | `HTMLElement \| RefObject<HTMLElement>` |  | Where the buttons' tooltips mount. Pass an element inside a themed subtree to inherit its theme. |
| `render` | `ReactElement \| (props, state) => ReactElement` |  | Renders the root as another element. |
| `className` | `string` |  | Merged last on the root. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop that points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab, Shift+Tab | Moves from the photo to zoom, the quarter turns, the ruler, Line up the eyes and Undo all. |
| Arrow keys on the photo | Move the photo that way by 2% of the frame; with Shift by 10%. |
| +, - | Zooms in or out. |
| R, Shift+R | Turns a quarter right or left. |
| 0 | Undoes everything. |
| Arrow keys, Page Up, Page Down, Home, End on the ruler | Straightens by half a degree, by 5 degrees, or to 45 degrees either way. |
| Enter on Line up the eyes | Shows a cross: arrows move it over the photo, Enter sets an eye. |
| Escape | Leaves Line up the eyes without closing a dialog around it. |

## Accessibility

- The stage is a named group. Its position is two sliders, left and right and up and down, so a screen reader passes the arrow keys on and reads where the photo stands.
- The ruler is a slider from -45 to 45, read as 3 degrees to the right.
- Turns, zooms from a key or wheel, and each step of lining up the eyes are said politely.
- Nothing needs a drag: the buttons zoom and turn, a press twice on a spot brings it to the middle, and a press on the ruler goes there.
- Line up the eyes works from the keyboard and from a screen reader's press, with a cross instead of a pointer.
- On touch devices every button is 44 px.

## Motion

A quarter turn, a button's zoom and Undo all glide with --merino-spring-layout; lining up the eyes takes twice --merino-dur-slow; past its edge the photo resists a drag and slides back. Thirds show while it moves and a finer grid while it is straightened. With reduced motion every change is there at once.

## Responsive

Fills the width of its container. The stage is 312 px high, 296 px on a phone, and takes its own touches, so the page does not scroll under a finger on the photo; two fingers zoom and never turn it.

## Notes for AI

- Keep the crop from onCropChange and call cropPhoto(src, crop) when the person saves; it gives a File of 512 px on its longest side.
- cropPhoto gives a JPG, or a PNG when the part holds see-through pixels. It reads the orientation a camera wrote, as the cropper shows it.
- Put it in a Dialog for a profile photo, and set eyes={false} for logos and covers.
- Store the crop with the original photo to reopen it in the same place through defaultCrop.

## Related

Links to read next; none of them is installed with this item.

- [Avatar](https://merino-ui.com/avatar/markdown) (`avatar`)
- `loupe`
- [Slider](https://merino-ui.com/slider/markdown) (`slider`)
