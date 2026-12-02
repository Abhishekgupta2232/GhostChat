import React, { useEffect } from "react";

export default function AdSlot({ slotId = "1234567890", format = "auto", className = "" }) {
  const adClient = import.meta.env.VITE_ADSENSE_CLIENT || "";

  useEffect(() => {
    if (adClient && window.adsbygoogle) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Ignore adblock or duplicate push errors
      }
    }
  }, [adClient]);

  // If AdSense publisher ID is configured in env, render real Google Ad
  if (adClient) {
    return (
      <div className={`w-full overflow-hidden rounded-xl my-3 ${className}`}>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={adClient}
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // Clean subtle placeholder before AdSense approval
  return (
    <div
      className={`w-full rounded-xl border border-dashed border-borderSubtle/70 bg-bgSecondary/40 py-3 px-4 text-center my-3 ${className}`}
    >
      <span className="text-[11px] uppercase tracking-widest text-textMuted/60 font-mono">
        Advertisement Space • Policy-Safe Placement
      </span>
    </div>
  );
}