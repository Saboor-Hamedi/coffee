"use client";

import Image from "next/image";
import { FaChevronLeft, FaChevronRight, FaHeart } from "react-icons/fa";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
}

interface MenuCarouselProps {
  title: string;
  items: MenuItem[];
}

export function MenuCarousel({ title, items }: MenuCarouselProps) {
  return (
    <div className="py-8">
      <div className="container">
        <h2
          data-aos="fade-up"
          className="text-center text-2xl sm:text-3xl font-bold text-gray-800 mb-10 tracking-widest uppercase"
        >
          {title}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 place-items-center">
          {items.map((item, index) => (
            <div
              key={item.id}
              data-aos="fade-up"
              data-aos-delay={index * 100}
              className="w-full max-w-[320px] rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group bg-[#e0d6cb] flex flex-col cursor-pointer"
            >
              <div className="relative h-64 w-full bg-black">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover group-hover:scale-105 duration-300"
                />
                <button className="absolute top-4 right-4 text-white/70 hover:text-white">
                  <FaHeart size={20} />
                </button>
              </div>
              
              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{item.name}</h3>
                  <p className="text-xs text-gray-700 mt-2 mb-4 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="flex justify-between items-center mt-auto">
                  <span className="font-bold text-gray-900">{item.price}</span>
                  <button className="bg-[#5a3f31] hover:bg-[#432d22] text-white text-xs px-4 py-2 rounded-[5px] duration-200">
                    Order Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel controls mockup */}
        <div className="flex justify-end gap-3 mt-8 max-w-[960px] mx-auto">
          <button className="p-3 bg-[#8b7355] text-white rounded-full hover:bg-[#6e5840] duration-200">
            <FaChevronLeft size={14} />
          </button>
          <button className="p-3 bg-[#5a3f31] text-white rounded-full hover:bg-[#432d22] duration-200">
            <FaChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
