"use client";

import { useState } from "react";
import { PhotoCropper, type PhotoCrop } from "./photo-cropper";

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
