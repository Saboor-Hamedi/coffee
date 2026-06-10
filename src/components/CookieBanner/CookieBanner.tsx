"use client";

import { useState, useEffect } from "react";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem("cookie-consent", "accepted");
    setVisible(false);
  };

  const reject = () => {
    localStorage.setItem("cookie-consent", "rejected");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 text-white px-4 py-3 shadow-lg">
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-sm text-white/80">
          We use cookies to improve your experience. By using our site, you
          accept our cookie policy.
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={reject}
            className="bg-white/20 hover:bg-white/30 text-white py-2 px-6 rounded-[5px] text-sm duration-200"
          >
            Reject
          </button>
          <button
            onClick={accept}
            className="bg-primary hover:bg-primary/80 text-white py-2 px-6 rounded-[5px] text-sm font-semibold duration-200"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
