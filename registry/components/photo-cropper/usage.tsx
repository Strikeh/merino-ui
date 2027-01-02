import { useState } from "react";
import { PhotoCropper, cropPhoto, type PhotoCrop } from "./photo-cropper";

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
