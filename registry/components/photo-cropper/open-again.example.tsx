"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { PhotoCropper, type PhotoCrop } from "./photo-cropper";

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
