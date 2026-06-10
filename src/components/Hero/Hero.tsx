"use client";

import Image from "next/image";
import { FaArrowRight } from "react-icons/fa";
import heroImg from "@/images/hero.png";

export function Hero() {
  return (
    <div id="home" className="min-h-[700px] flex items-center justify-center pt-32 pb-20 bg-[#f3eef0] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Images & Stats */}
          <div className="flex flex-col relative order-2 lg:order-1 mt-8 lg:mt-0 items-center lg:items-start">
            {/* The Image */}
            <div data-aos="fade-right" className="relative w-full max-w-[320px] sm:max-w-[400px] lg:max-w-[500px] mx-auto lg:mx-0 group perspective-1000">
              <Image
                src={heroImg}
                alt="Coffee cups"
                width={600}
                height={600}
                className="w-full h-auto object-contain transition-transform duration-700 ease-out group-hover:scale-105 group-hover:-translate-y-3 group-hover:rotate-1 drop-shadow-2xl"
                priority
              />
            </div>
            
            {/* Stats */}
            <div data-aos="fade-up" data-aos-delay="200" className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-8 mt-8 lg:mt-4 ml-0 lg:ml-8 w-full">
              <div className="text-center">
                <h3 className="text-3xl sm:text-4xl font-bold text-[#5a3411]">1K+</h3>
                <p className="text-[#8c6b5d] font-medium mt-1 text-sm sm:text-base">Reviews</p>
              </div>
              <div className="hidden sm:block w-[1px] h-10 sm:h-12 bg-[#8c6b5d]/30"></div>
              <div className="text-center">
                <h3 className="text-3xl sm:text-4xl font-bold text-[#5a3411]">3k+</h3>
                <p className="text-[#8c6b5d] font-medium mt-1 text-sm sm:text-base">Best Sell</p>
              </div>
              <div className="hidden sm:block w-[1px] h-10 sm:h-12 bg-[#8c6b5d]/30"></div>
              <div className="text-center">
                <h3 className="text-3xl sm:text-4xl font-bold text-[#5a3411]">150+</h3>
                <p className="text-[#8c6b5d] font-medium mt-1 text-sm sm:text-base">Menu</p>
              </div>
            </div>
          </div>

          {/* Right Side: Text & CTA */}
          <div className="flex flex-col justify-center order-1 lg:order-2 items-center lg:items-start text-center lg:text-left">
            <h1 
              data-aos="fade-left"
              className="text-4xl sm:text-5xl lg:text-7xl font-bold text-[#5a3411] leading-[1.2] lg:leading-[1.1] tracking-tight mb-4 sm:mb-6"
            >
              Enjoy Your<br className="hidden sm:block" /> Morning Coffee
            </h1>
            
            <p 
              data-aos="fade-left" 
              data-aos-delay="100"
              className="text-[#8c6b5d] text-base sm:text-lg max-w-[280px] sm:max-w-md leading-relaxed mb-8 sm:mb-10 mx-auto lg:mx-0"
            >
              Boost your productivity and build your mood with a glass of coffee in the morning, 100% natural from garden.
            </p>
            
            <div data-aos="fade-left" data-aos-delay="200">
              <button className="flex items-center gap-4 bg-[#5a3411] text-white pl-8 pr-2 py-2 rounded-full hover:bg-[#43260c] transition-colors group">
                <span className="font-medium text-[15px]">Order Now</span>
                <span className="bg-white text-[#5a3411] p-3 rounded-full group-hover:scale-105 transition-transform">
                  <FaArrowRight size={14} className="-rotate-45" />
                </span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
