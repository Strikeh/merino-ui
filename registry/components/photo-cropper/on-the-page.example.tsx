"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "./photo-cropper";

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
