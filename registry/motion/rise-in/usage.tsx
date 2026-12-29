import type { CSSProperties } from "react";
import "./rise-in.css";

export function Updates({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li
          key={item}
          data-merino-rise-in
          style={{ "--merino-rise-index": index } as CSSProperties}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
