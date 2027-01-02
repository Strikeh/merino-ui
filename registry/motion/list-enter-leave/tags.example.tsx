"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import "./list-enter-leave.css";
import { useLeaving } from "./list-enter-leave";

interface Tag {
  name: string;
  leaving: boolean;
}

function TagRow({ tag, setTags }: { tag: Tag; setTags: Dispatch<SetStateAction<Tag[]>> }) {
  const ref = useLeaving<HTMLLIElement>(tag.leaving, () =>
    setTags((current) => current.filter((t) => t.name !== tag.name)),
  );
  return (
    <li
      ref={ref}
      data-merino-list-item
      // Every tag is there from the start: none unfolds, each still leaves.
      data-merino-list-still
      data-state={tag.leaving ? "leaving" : undefined}
      inert={tag.leaving}
    >
      <div>
        <div className="flex items-center gap-2 py-1">
          {tag.name}
          <button
            type="button"
            aria-label={"Remove " + tag.name}
            className="pointer-coarse:size-(--merino-hit-min)"
            onClick={() =>
              setTags((current) =>
                current.map((t) => (t.name === tag.name ? { ...t, leaving: true } : t)),
              )
            }
          >
            x
          </button>
        </div>
      </div>
    </li>
  );
}

export function Example() {
  const [tags, setTags] = useState([
    { name: "design", leaving: false },
    { name: "research", leaving: false },
  ]);
  return (
    <ul aria-label="Tags" className="flex flex-col text-ui-sm">
      {tags.map((tag) => (
        <TagRow key={tag.name} tag={tag} setTags={setTags} />
      ))}
    </ul>
  );
}
