"use client";

import { Beam, BeamPoint } from "./beam";

const tile =
  "rounded-card border border-border bg-surface-raised px-4 py-4 text-center text-ui-base font-medium text-fg shadow-ui-sm";

export function Example() {
  return (
    <Beam
      label="The app asks the server, the server asks the database, and the answer comes back the same way"
      links={[
        { from: "app", to: "server" },
        { from: "server", to: "database" },
        { from: "database", to: "server" },
        { from: "server", to: "app" },
      ]}
      every={5000}
      shape="square"
      className="w-full max-w-lg"
    >
      <div className="flex flex-col items-center gap-14 sm:flex-row sm:justify-between">
        <BeamPoint id="app" label="Your app" className={tile}>
          Your app
        </BeamPoint>
        <BeamPoint id="server" label="Server" className={tile}>
          Server
        </BeamPoint>
        <BeamPoint id="database" label="Database" className={tile}>
          Database
        </BeamPoint>
      </div>
    </Beam>
  );
}
