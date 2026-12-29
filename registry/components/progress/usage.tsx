import { Progress } from "./progress";

export function UploadProgress({ percent }: { percent: number }) {
  return <Progress label="Uploading report" value={percent} showValue />;
}
