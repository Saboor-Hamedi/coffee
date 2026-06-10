"use client";

import Image from "next/image";
import { GiCoffeeBeans } from "react-icons/gi";
import { FaMugHot } from "react-icons/fa";
import { IoSnow } from "react-icons/io5";
import { ASSETS } from "@/lib/constants";

const bgImageStyle: React.CSSProperties = {
  backgroundImage: `url(${ASSETS.bannerBg})`,
  backgroundColor: "#270c03",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
  height: "100%",
  width: "100%",
};

export function Banner() {
  return (
    <div id="about" style={bgImageStyle}>
      <div className="bg-black/50 min-h-[550px] flex justify-center items-center py-12 sm:py-0 text-white">
        <div className="container">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div data-aos="zoom-in" className="flex justify-center">
              <Image
                src={ASSETS.bannerImage}
                alt="Premium blend coffee"
                width={430}
                height={430}
                className="max-w-[280px] sm:max-w-[430px] w-full mx-auto drop-shadow-[10px_-10px_12px_rgba(0,0,0,1)] spin"
              />
            </div>
            <div className="flex flex-col justify-center gap-6 sm:pt-0">
              <h1
                data-aos="fade-up"
                className="text-3xl sm:text-4xl font-bold font-cursive"
              >
                Signature Blend Coffee
              </h1>
              <p
                data-aos="fade-up"
                className="text-sm text-white/80 tracking-wide leading-6"
              >
                Carefully selected beans, roasted in small batches, and brewed
                to deliver a rich and balanced cup every time.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-4">
                  <div data-aos="fade-up" className="flex items-center gap-3">
                    <GiCoffeeBeans className="text-xl h-10 w-10 shrink-0 p-2 rounded-full bg-amber-100 text-amber-800" />
                    <span className="text-sm sm:text-base">Premium Coffee</span>
                  </div>
                  <div
                    data-aos="fade-up"
                    data-aos-delay="200"
                    className="flex items-center gap-3"
                  >
                    <FaMugHot className="text-xl h-10 w-10 shrink-0 p-2 rounded-full bg-orange-200 text-orange-800" />
                    <span className="text-sm sm:text-base">Hot Coffee</span>
                  </div>
                  <div
                    data-aos="fade-up"
                    data-aos-delay="400"
                    className="flex items-center gap-3"
                  >
                    <IoSnow className="text-xl h-10 w-10 shrink-0 p-2 rounded-full bg-sky-100 text-sky-700" />
                    <span className="text-sm sm:text-base">Cold Coffee</span>
                  </div>
                </div>
                <div
                  data-aos="slide-left"
                  className="border-l-4 border-primary/50 pl-4 sm:pl-6 space-y-2"
                >
                  <h2 className="text-xl sm:text-2xl font-semibold font-cursive">
                    Brew Notes
                  </h2>
                  <p className="text-sm text-white/80">
                    Short wait, rich aroma, smooth finish. Great coffee should
                    feel simple and memorable.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
