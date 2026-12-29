import { testTurnedDrawings } from "./turned-drawings";

const forward = 'svg:has(> path[d="M3 8h10M9 4l4 4-4 4"])';
const away = 'svg:has(> path[d="M5.5 10.5 11 5M6 5h5v5"])';

testTurnedDrawings([
  { item: "breadcrumb", turns: ['[data-slot="breadcrumb"] svg:has(> path[d="M6 4l4 4-4 4"])'] },
  { item: "button", turns: [forward, away] },
  { item: "button", example: "icons", turns: [forward, away] },
  { item: "calendar", turns: ['[data-slot="calendar-nav"] svg'] },
  { item: "dropdown-menu", open: true, turns: ['[data-slot="dropdown-menu-sub-trigger"] > svg'] },
  { item: "list", example: "settings-menu", turns: ["svg"] },
  {
    item: "pagination",
    turns: ['[data-slot="pagination-previous"] svg', '[data-slot="pagination-next"] svg'],
  },
  {
    item: "password-field",
    fills: ['[data-slot="password-field-segment"]'],
  },
]);
