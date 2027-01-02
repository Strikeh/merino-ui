"use client";

import { useState } from "react";
import { Button, type ButtonVariant } from "../button/button";
import { TooltipProvider } from "../tooltip/tooltip";
import { LatchButton, type LatchButtonProps } from "./latch-button";

type Values = Record<string, string | number | boolean>;

/** The one button the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const [following, setFollowing] = useState(false);
  const online = values.online !== false;
  return (
    <TooltipProvider>
      <LatchButton
        subject="Noor Haddad"
        pressedLabel="Following"
        releaseLabel="Unfollow"
        pressed={following}
        onPressedChange={setFollowing}
        onAction={() =>
          new Promise<void>((resolve, reject) =>
            setTimeout(() => (online ? resolve() : reject(new Error("offline"))), 600),
          )
        }
        variant={values.variant as LatchButtonProps["variant"]}
        size={values.size as LatchButtonProps["size"]}
        undo={values.undo as LatchButtonProps["undo"]}
        undoFor={values.undoFor as number}
        online={online}
        iconOnly={values.iconOnly === true}
        disabled={values.disabled === true}
      >
        Follow
      </LatchButton>
    </TooltipProvider>
  );
}

/** Each look as a small button of that look. */
export function Sample({ value }: { value: string | number }) {
  return (
    // A drawing, not a target: the touch height would overflow its tile.
    <Button
      variant={value as ButtonVariant}
      size="sm"
      className="h-6 px-1.5 text-ui-xs pointer-coarse:min-h-0"
    >
      Follow
    </Button>
  );
}

export function snippet() {
  return {
    children: "Follow",
    props: ['pressedLabel="Following"', 'releaseLabel="Unfollow"', "onAction={save}"],
  };
}
