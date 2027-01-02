"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";

const columns = ["To do", "In progress", "Done"];

export function Example() {
  const [cards, setCards] = useState([
    { id: "UX-212", title: "Rewrite the invite email", column: "To do" },
    { id: "UX-218", title: "Audit focus rings", column: "In progress" },
    { id: "UX-224", title: "Ship the billing page", column: "Done" },
  ]);
  const move = (id: string, column: string) =>
    setCards((all) => all.map((card) => (card.id === id ? { ...card, column } : card)));
  return (
    <ul className="grid w-80 max-w-full gap-2">
      {cards.map((card) => (
        <li key={card.id}>
          <ContextMenu>
            <ContextMenuTrigger className="grid gap-1 rounded-control border border-(--merino-control-edge) bg-fill px-3 py-2">
              <span className="text-ui-base text-fg">{card.title}</span>
              <span className="text-ui-sm text-fg-muted">
                {card.id} <span className="ms-2">{card.column}</span>
              </span>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuRadioGroup
                    value={card.column}
                    onValueChange={(column) => move(card.id, column)}
                  >
                    {columns.map((column) => (
                      <ContextMenuRadioItem key={column} value={column}>
                        {column}
                      </ContextMenuRadioItem>
                    ))}
                  </ContextMenuRadioGroup>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuItem onClick={() => move(card.id, "Done")}>Mark as done</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                tone="danger"
                onClick={() => setCards((all) => all.filter((c) => c.id !== card.id))}
              >
                Archive card
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </li>
      ))}
    </ul>
  );
}
