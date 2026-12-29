import { Meter } from "./meter";

export function StorageMeter({ usedGb }: { usedGb: number }) {
  return <Meter label="Storage" value={usedGb} max={10} valueText={`${usedGb} of 10 GB`} />;
}
