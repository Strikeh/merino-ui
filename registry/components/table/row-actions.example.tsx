"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../dropdown-menu/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export function Example() {
  const [clients, setClients] = useState(["Northwind Traders", "Lumen Studio", "Fieldwork Ltd"]);
  const [message, setMessage] = useState("");
  return (
    <div className="grid w-full max-w-md gap-2">
      <Table aria-label="Clients">
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead align="end">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client}>
              <TableCell>{client}</TableCell>
              <TableCell align="end">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={`Actions for ${client}`}
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-button text-fg-muted hover:bg-surface-hover hover:text-fg data-popup-open:bg-surface-hover pointer-coarse:size-(--merino-hit-min)"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-4"
                      fill="currentColor"
                    >
                      <circle cx="3.5" cy="8" r="1.25" />
                      <circle cx="8" cy="8" r="1.25" />
                      <circle cx="12.5" cy="8" r="1.25" />
                    </svg>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setMessage(`Opened ${client}.`)}>
                      Open
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      tone="danger"
                      onClick={() => {
                        setClients((all) => all.filter((name) => name !== client));
                        setMessage(`Removed ${client}.`);
                      }}
                    >
                      Remove
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p role="status" className="min-h-5 text-ui-sm text-fg-muted">
        {message}
      </p>
    </div>
  );
}
