"use client";

import Image from "next/image";
import { galleryData } from "@/data/gallery";

export function Gallery() {
  return (
    <>
      <span id="gallery" />
      <div className="py-14 bg-gray-50">
        <div className="container">
          <div className="text-center mb-10">
            <h1
              data-aos="fade-up"
              className="text-4xl font-bold font-cursive text-gray-800"
            >
              Our Gallery
            </h1>
            <p data-aos="fade-up" data-aos-delay="100" className="text-gray-600 mt-2">
              A glimpse into our coffee world
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-4xl mx-auto">
            {galleryData.map((item, index) => (
              <div
                key={item.id}
                data-aos="zoom-in"
                data-aos-delay={String((index % 3) * 100)}
                className="overflow-hidden rounded-xl shadow-md group aspect-square sm:aspect-[4/3]"
              >
                <Image
                  src={item.img}
                  alt={item.alt}
                  width={400}
                  height={300}
                  className="w-full h-full object-cover group-hover:scale-110 duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
