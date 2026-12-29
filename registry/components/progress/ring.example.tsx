import { Progress } from "./progress";

export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Progress shape="ring" size="lg" value={64} showValue label="Uploading 3 files" />
      <Progress shape="ring" size="sm" value={null} label="Preparing export" />
    </div>
  );
}
