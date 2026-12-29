import { Read, ShortRead } from "./short-read";

export function Example() {
  return (
    // Room for the whole text, so the page stays put when the start time shortens it after load.
    <ShortRead defaultValue={15} className="min-h-156 w-full max-w-md sm:min-h-136">
      <h3>Move your exports to version 3</h3>
      <p>
        <Read level={1}>Version 3 replaces version 2, which stops on 1 June 2027.</Read>{" "}
        <Read level={2}>Most apps change one line, the address, and are done in an afternoon.</Read>{" "}
        <Read level={3}>Version 2 keeps working until that day.</Read>
      </p>
      <pre data-read="2">
        <code>{`const run = await fetch("/v3/exports", {
  method: "POST",
  body: order,
});`}</code>
      </pre>
      <h4>What changes</h4>
      <ol>
        <li data-read="2">Large exports answer with a link, not with the file itself.</li>
        <li data-read="3">Dates are in UTC, also for accounts in another time zone.</li>
        <li data-read="1">
          The field owner is now called createdBy. Rename it, or the import fails.
        </li>
        <li>The limit rises from 60 to 300 requests a minute.</li>
      </ol>
    </ShortRead>
  );
}
