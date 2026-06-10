"use client";

import Image from "next/image";
import { servicesData } from "@/data/services";

export function Services() {
  return (
    <>
      <span id="services" />
      <div className="py-10">
        <div className="container">
          <div className="text-center mb-20">
            <h1 className="text-4xl font-bold font-cursive text-gray-800">
              Our Menu
            </h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 md:gap-5 place-items-center">
            {servicesData.map((service) => (
              <div
                key={service.id}
                data-aos="fade-up"
                data-aos-delay={service.aosDelay}
                className="rounded-2xl bg-white hover:bg-primary hover:text-white relative shadow-xl duration-500 group w-full max-w-[300px]"
              >
                <div className="h-[122px]">
                  <Image
                    src={service.img}
                    alt={service.name}
                    width={200}
                    height={122}
                    className="max-w-[200px] block mx-auto transform -translate-y-14 group-hover:scale-105 group-hover:rotate-6 duration-300"
                  />
                </div>
                <div className="p-4 text-center">
                  <h2 className="text-xl font-bold">{service.name}</h2>
                  <p className="text-gray-500 group-hover:text-white duration-300 text-sm line-clamp-2">
                    {service.description}
                  </p>
                  <p className="text-lg font-bold text-primary group-hover:text-white mt-2">
                    {service.price}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
