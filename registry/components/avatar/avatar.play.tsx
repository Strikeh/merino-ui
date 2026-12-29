"use client";

import { Avatar, AvatarFallback, AvatarImage, type AvatarSize } from "./avatar";

type Values = Record<string, string | number | boolean>;

const INITIALS = "MJ";
const PICTURE = new URL("./pictures/mara-jensen.webp", import.meta.url).href;
/** The address the code line shows: the reader's own file, not the one this page was built with. */
const PICTURE_IN_CODE = "/mara-jensen.webp";

const presence: Record<string, string> = {
  neutral: "Offline",
  success: "Online",
  warning: "Away",
  danger: "Busy",
};

/** The one avatar the settings panel changes. */
export function Play({ values }: { values: Values }) {
  const status = String(values.status);
  return (
    <Avatar
      size={values.size as AvatarSize}
      shape={values.shape as "circle" | "square"}
      {...(status === "none"
        ? null
        : {
            status: status as "neutral" | "success" | "warning" | "danger",
            statusLabel: presence[status],
          })}
    >
      {values.src ? <AvatarImage src={PICTURE} alt="Mara Jensen" /> : null}
      <AvatarFallback>{INITIALS}</AvatarFallback>
    </Avatar>
  );
}

export function snippet(values: Values) {
  const status = String(values.status);
  const picture = values.src ? `<AvatarImage src="${PICTURE_IN_CODE}" alt="Mara Jensen" />` : "";
  return {
    children: `${picture}<AvatarFallback>${INITIALS}</AvatarFallback>`,
    composite: {
      status: (status === "none"
        ? []
        : [
            ["status", status],
            ["statusLabel", presence[status]!],
          ]) as [string, string][],
    },
  };
}
