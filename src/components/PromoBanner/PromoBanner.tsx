"use client";

import { ASSETS } from "@/lib/constants";
import { FaAngleDoubleRight } from "react-icons/fa";

export function PromoBanner() {
  const bgStyle: React.CSSProperties = {
    backgroundImage: `url(${ASSETS.promoBanner})`,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
  };

  return (
    <div className="py-16 sm:py-24 relative" style={bgStyle}>
      <div className="absolute inset-0 bg-[#bba792]/60 z-0"></div>
      
      <div className="container relative z-10 flex flex-col items-center justify-center h-full text-center">
        <h2 
          data-aos="fade-up" 
          className="text-3xl sm:text-4xl font-bold text-[#4a3b32] mb-6 max-w-lg"
        >
          Check out our best coffee beans
        </h2>
        <button 
          data-aos="fade-up"
          data-aos-delay="200"
          className="bg-[#4a3b32] hover:bg-[#322721] text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2 duration-200"
        >
          Explore Our Products <FaAngleDoubleRight size={14} />
        </button>
      </div>
    </div>
  );
}
