"use client";

import { useRef } from "react";
import { useReorderGlide } from "./reorder-glide";
import "./reorder-glide.css";

export function Ranking({ names }: { names: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  useReorderGlide(ref, names);
  return (
    <ul ref={ref} data-merino-glide>
      {names.map((name) => (
        <li key={name} data-glide-key={name}>
          {name}
        </li>
      ))}
    </ul>
  );
}
