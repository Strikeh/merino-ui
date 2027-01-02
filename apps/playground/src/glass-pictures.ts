// Test pictures for data-surface="glass": a photo, a pale one, a dark one and a hard one with black,
// white and saturated blocks side by side, the worst ground a pane can stand on.
const svg = (body: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">${body}</svg>`,
  )}`;

export const glassPictures = {
  evening: new URL("../../../registry/components/backdrop/pictures/evening.webp", import.meta.url)
    .href,
  fog: svg(
    '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="1" stop-color="#c9d3da"/></linearGradient></defs><rect width="1200" height="900" fill="url(#g)"/><path d="M0 620q300-220 620 0t580-40v320H0z" fill="#aebcc6"/><path d="M0 760q260-160 560 0t640-60v200H0z" fill="#8ea0ad"/><circle cx="880" cy="200" r="110" fill="#fff"/>',
  ),
  night: svg(
    '<rect width="1200" height="900" fill="#0b1026"/><circle cx="920" cy="220" r="90" fill="#f1e9c9"/><path d="M0 700 320 380l280 270 190-170 410 320v100H0z" fill="#1c2b4d"/><path d="M0 800q400-140 700 0t500-40v140H0z" fill="#05070f"/>',
  ),
  blocks: svg(
    '<rect width="1200" height="900" fill="#fff"/><path d="M0 0h200v450H0zM400 0h200v450H400zM800 0h200v450H800zM200 450h200v450H200zM600 450h200v450H600zM1000 450h200v450h-200z" fill="#000"/><path d="M200 0h200v450H200z" fill="#e4002b"/><path d="M600 0h200v450H600z" fill="#00a651"/><path d="M1000 0h200v450h-200z" fill="#0047ff"/><path d="M400 450h200v450H400z" fill="#ffd400"/>',
  ),
};

export type GlassPicture = keyof typeof glassPictures;
