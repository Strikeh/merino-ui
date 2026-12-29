/**
 * The names a chart's axis prints at a width in px, read from its container rules, since jsdom applies none.
 * The browser specs measure the gaps between them.
 */
export function namesAt(axis: Element, width: number): string {
  const rules = [...document.querySelectorAll("style")]
    .map((style) => style.textContent)
    .join("\n")
    .matchAll(
      /@container \(width < ([\d.]+)rem\)(?: and \(width >= ([\d.]+)rem\))? \{\s*([^{]+) \{/g,
    );
  const hiding = [...rules]
    .filter(([, below, from]) => width < Number(below) * 16 && width >= Number(from ?? 0) * 16)
    .map(([, , , selector]) => selector as string);
  return [...axis.children]
    .filter((name) => !hiding.some((selector) => name.matches(selector)))
    .map((name) => name.textContent)
    .join(" ");
}
