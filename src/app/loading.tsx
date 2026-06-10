"use client";

import { PulseLoader } from "react-spinners";

export default function Loading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] bg-[#fdfbfb]">
      <PulseLoader color="#5a3f31" size={15} margin={5} speedMultiplier={0.8} />
      <p className="mt-4 text-[#8c6b5d] font-bold text-sm tracking-widest uppercase animate-pulse">Loading...</p>
    </div>
  );
}
