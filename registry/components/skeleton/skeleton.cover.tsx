import { Panel } from "../../covers/kit";
import { Skeleton, SkeletonText } from "./skeleton";

export function Cover() {
  return (
    <Panel className="w-[272px]">
      <div className="flex items-center gap-3">
        <Skeleton animated={false} shape="circle" />
        <SkeletonText animated={false} lines={2} className="grow" />
      </div>
      <Skeleton animated={false} className="mt-4 h-16 w-full" />
    </Panel>
  );
}
