import { ShortRead } from "./short-read";

// As a CMS would send it: the marks are attributes in the HTML.
const html = `
<h3>Before you visit the archive</h3>
<p><span data-read="1">The reading room opens on weekdays from 9:00 to 16:30.</span>
<span data-read="2">Order boxes two working days ahead, so they are waiting for you.</span>
<span data-read="3">You can order at most six boxes a day.</span></p>
<p><span data-read="1">Bring photo identification.</span>
<span data-read="2">Bags and coats go in the lockers by the entrance.</span>
<span data-read="3">Pencils are welcome; pens are not.</span></p>
<p>The nearest tram stop is Market Square, three minutes on foot.</p>`;

export function Example() {
  return (
    // Room for the whole text, so the page stays put when the start time shortens it after load.
    <ShortRead defaultValue={15} className="min-h-104 w-full max-w-md sm:min-h-88">
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </ShortRead>
  );
}
