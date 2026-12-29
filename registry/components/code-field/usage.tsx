import { CodeField } from "./code-field";

export function VerifyPhone({ onComplete }: { onComplete: (code: string) => void }) {
  return <CodeField label="Verification code" length={6} onComplete={onComplete} />;
}
