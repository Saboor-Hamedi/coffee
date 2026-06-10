"use client";

import Image from "next/image";
import { ASSETS } from "@/lib/constants";
import { FaMotorcycle } from "react-icons/fa";
import { SiGojek } from "react-icons/si";

const backgroundStyle: React.CSSProperties = {
  backgroundImage: `url(${ASSETS.appStoreBg})`,
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
  height: "100%",
  width: "100%",
};

export function AppStore() {
  return (
    <div className="py-14" style={backgroundStyle}>
      <div className="container">
        <div className="grid sm:grid-cols-2 grid-cols-1 items-center gap-4">
          <div
            data-aos="fade-up"
            data-aos-duration="300"
            className="space-y-6 max-w-xl mx-auto"
          >
            <h1 className="text-2xl text-center sm:text-left sm:text-4xl font-semibold text-white/90 pl-3">
              Coffee Cafe is available for Android and iOS
            </h1>
            <div className="flex flex-wrap justify-center sm:justify-start items-center">
              <a href="#">
                <Image
                  src={ASSETS.playStoreImg}
                  alt="Play store"
                  width={200}
                  height={80}
                  className="max-w-[150px] sm:max-w-[120px] md:max-w-[200px]"
                />
              </a>
              <a href="#">
                <Image
                  src={ASSETS.appStoreImg}
                  alt="App store"
                  width={200}
                  height={80}
                  className="max-w-[150px] sm:max-w-[120px] md:max-w-[200px]"
                />
              </a>
            </div>
            <div className="pl-3 space-y-2">
              <h2 className="text-xl font-semibold text-white/90">
                Order for Delivery
              </h2>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#"
                  className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white py-2 px-4 rounded-full text-sm duration-200"
                >
                  <SiGojek /> GoFood
                </a>
                <a
                  href="#"
                  className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white py-2 px-4 rounded-full text-sm duration-200"
                >
                  <FaMotorcycle /> GrabFood
                </a>
              </div>
            </div>
          </div>
          <div />
        </div>
      </div>
    </div>
  );
}
