"use client";

import * as React from "react";

interface AdSlotProps {
  enabled: boolean;
  clientId: string;
  slotId: string;
  format?: "auto" | "fluid" | "rectangle";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({
  enabled,
  clientId,
  slotId,
  format = "auto",
  className = "",
}: AdSlotProps) {
  const pushed = React.useRef(false);

  React.useEffect(() => {
    if (!enabled || !clientId || !slotId || pushed.current) return;
    pushed.current = true;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      return;
    }
  }, [enabled, clientId, slotId]);

  if (!enabled || !clientId || !slotId) {
    return null;
  }

  return (
    <div className={`my-4 overflow-hidden ${className}`}>
      <ins
        className="adsbygoogle block"
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
