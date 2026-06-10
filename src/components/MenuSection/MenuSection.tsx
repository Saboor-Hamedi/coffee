"use client";

import { useState } from "react";
import Image from "next/image";
import { FaHeart } from "react-icons/fa";
import { useCart } from "@/context/CartContext";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  image: string;
  category: "coffee" | "dessert";
}

interface MenuSectionProps {
  items: MenuItem[];
}

export function MenuSection({ items }: MenuSectionProps) {
  const [activeTab, setActiveTab] = useState<"all" | "coffee" | "dessert">("all");
  const { addToCart } = useCart();

  const filteredItems = items.filter(
    (item) => activeTab === "all" || item.category === activeTab
  );

  return (
    <div className="bg-white py-14">
      <div className="container">
        <h2
          data-aos="fade-up"
          className="text-center text-2xl sm:text-3xl font-bold text-gray-800 mb-8 tracking-widest uppercase"
        >
          Our Menu
        </h2>

        {/* Filter Tabs */}
        <div data-aos="fade-up" data-aos-delay="100" className="flex justify-center gap-3 mb-10">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === "all"
                ? "bg-[#5a3f31] text-white"
                : "bg-gray-100 text-[#5a3f31] hover:bg-gray-200"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab("coffee")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === "coffee"
                ? "bg-[#5a3f31] text-white"
                : "bg-gray-100 text-[#5a3f31] hover:bg-gray-200"
            }`}
          >
            Coffee
          </button>
          <button
            onClick={() => setActiveTab("dessert")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === "dessert"
                ? "bg-[#5a3f31] text-white"
                : "bg-gray-100 text-[#5a3f31] hover:bg-gray-200"
            }`}
          >
            Desserts
          </button>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 place-items-center max-w-[1000px] mx-auto">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              data-aos="fade-up"
              data-aos-delay={index * 50}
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
                  <button 
                    onClick={() => addToCart(item)}
                    className="bg-[#5a3f31] hover:bg-[#432d22] text-white text-xs px-4 py-2 rounded-[5px] duration-200"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
