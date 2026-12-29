/**
 * Puts `text` on the clipboard and rejects when the browser refuses. `navigator.clipboard` exists only
 * on https and localhost, and the shared playground and docs site are served over plain http, so
 * without it the text goes through a selected field and the browser's older copy command. It lives
 * here because the docs site may import from the playground, never the other way round: the public
 * export holds the playground without the docs site.
 */
export async function copyText(text: string): Promise<void> {
  if (window.isSecureContext) return navigator.clipboard.writeText(text);
  const focused = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  // Read-only keeps a phone's keyboard closed; fixed keeps the page from scrolling to the field.
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  if (!copied) throw new Error("The browser refused to copy.");
}
