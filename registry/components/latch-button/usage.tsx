import { useState } from "react";
import { LatchButton } from "./latch-button";

export function FollowButton({ save }: { save: (next: boolean) => Promise<unknown> }) {
  const [following, setFollowing] = useState(false);
  return (
    <LatchButton
      subject="Noor Haddad"
      pressedLabel="Following"
      releaseLabel="Unfollow"
      pressed={following}
      onPressedChange={setFollowing}
      onAction={save}
    >
      Follow
    </LatchButton>
  );
}
