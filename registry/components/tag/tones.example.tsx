import { Tag } from "./tag";

export function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag dot tone="neutral">
        Draft
      </Tag>
      <Tag dot tone="info">
        In review
      </Tag>
      <Tag dot tone="success">
        Approved
      </Tag>
      <Tag dot tone="warning">
        Waiting on client
      </Tag>
      <Tag dot tone="danger">
        Blocked
      </Tag>
    </div>
  );
}
