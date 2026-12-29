"use client";

import { useEffect, useState } from "react";
import { SocialButton } from "./social-button";

const brands = ["google", "microsoft", "github"] as const;

export function Example() {
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    if (pending === null) return;
    const done = window.setTimeout(() => setPending(null), 2000);
    return () => window.clearTimeout(done);
  }, [pending]);
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      {brands.map((brand) => (
        <SocialButton
          key={brand}
          provider={brand}
          loading={pending === brand}
          disabled={pending !== null && pending !== brand}
          onClick={() => setPending(brand)}
        />
      ))}
    </div>
  );
}
