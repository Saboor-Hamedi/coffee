"use client";

import { Suspense } from "react";
import SuccessContent from "@/components/Checkout/SuccessContent";

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-white">
      <Suspense fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
