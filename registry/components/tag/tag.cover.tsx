import { Panel } from "../../covers/kit";
import { Tag } from "./tag";

const remove = () => undefined;

export const coverWidth = 352;
export const drawingPart = ':has(> [data-slot="tag-label"])';

export function Cover() {
  return (
    <Panel className="flex w-[270px] flex-wrap gap-2 p-3.5">
      <Tag dot tone="accent" onRemove={remove}>
        Design
      </Tag>
      <Tag dot tone="success" onRemove={remove}>
        Growth
      </Tag>
      <Tag dot tone="warning" onRemove={remove}>
        Brand
      </Tag>
      <Tag dot tone="info" onRemove={remove}>
        Research
      </Tag>
    </Panel>
  );
}
