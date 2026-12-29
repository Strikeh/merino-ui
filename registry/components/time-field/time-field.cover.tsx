import { TimeField } from "./time-field";

export const coverWidth = 408;

export function Cover() {
  return (
    <div className="w-[216px] self-start pt-3">
      <TimeField label="Start time" defaultValue="09:30" step={480} hourCycle={24} defaultOpen />
    </div>
  );
}
