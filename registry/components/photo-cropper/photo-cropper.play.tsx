import { PhotoCropper, type PhotoCropperShape, type PhotoCropperSurround } from "./photo-cropper";

type Values = Record<string, string | number | boolean>;

const PHOTO = new URL("./pictures/harbour.webp", import.meta.url).href;

export function Play({ values }: { values: Values }) {
  return (
    <PhotoCropper
      src={PHOTO}
      className="max-w-sm"
      shape={values.shape as PhotoCropperShape}
      surround={values.surround as PhotoCropperSurround}
      eyes={values.eyes === true}
      straighten={values.straighten === true}
      disabled={values.disabled === true}
    />
  );
}

export function snippet() {
  return { props: ['src="/you.jpg"'] };
}
