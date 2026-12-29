import { CopyButton } from "./copy-button";

export function InviteLink({ url }: { url: string }) {
  return <CopyButton value={url} copyLabel="Copy link" />;
}
