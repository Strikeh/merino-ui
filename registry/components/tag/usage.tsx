import { Tag } from "./tag";

export function LabelTag({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <Tag dot tone="accent" onRemove={onRemove}>
      {name}
    </Tag>
  );
}
