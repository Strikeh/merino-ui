/** Every line Photo cropper writes or says, so a caller can put it in another language. */
export const photoCropperLabels = {
  photo: "Photo to crop. Arrow keys move it, plus and minus zoom, R turns it, 0 undoes all.",
  across: "Photo position, left and right",
  upright: "Photo position, up and down",
  centred: "In the middle",
  acrossBy: (percent: number) => `${Math.abs(percent)}% ${percent > 0 ? "right" : "left"}`,
  uprightBy: (percent: number) => `${Math.abs(percent)}% ${percent > 0 ? "down" : "up"}`,
  zoom: "Zoom",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  turnLeft: "Turn a quarter left",
  turnRight: "Turn a quarter right",
  straighten: "Straighten",
  straight: "Straight",
  degrees: (degrees: number) =>
    `${Math.abs(degrees)} ${Math.abs(degrees) === 1 ? "degree" : "degrees"} to the ${degrees > 0 ? "right" : "left"}`,
  eyes: "Line up the eyes",
  undo: "Undo all",
  firstEye: "Press one eye",
  secondEye: "Now the other eye",
  firstEyeKeys: "Arrows to one eye, then Enter",
  secondEyeKeys: "Arrows to the other eye, then Enter",
  tooClose: "Too close. Press the other eye",
  levelled: (degrees: number) =>
    `Eyes level. Turned ${degrees} degrees, moved to the middle and sized.`,
  moved: "Moved",
  toMiddle: "Moved to the middle",
  zoomed: (percent: number) => `Zoom ${percent}%`,
  turnedLeft: "Turned left",
  turnedRight: "Turned right",
  undone: "Back to the start",
  unreadable: "This photo cannot be opened here. Choose a JPG, PNG or WebP.",
};

export type PhotoCropperLabels = typeof photoCropperLabels;
