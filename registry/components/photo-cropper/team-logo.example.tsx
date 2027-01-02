"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "./photo-cropper";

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
