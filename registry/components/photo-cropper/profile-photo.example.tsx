"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../dialog/dialog";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "./photo-cropper";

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
