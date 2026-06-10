"use client";

import { FaMugHot, FaIceCream } from "react-icons/fa";
import { GiCoffeeCup, GiCupcake } from "react-icons/gi";

export function Categories() {
  const categories = [
    { name: "Hot Coffee", icon: <FaMugHot className="text-4xl text-[#4a3b32]" /> },
    { name: "Cold Coffee", icon: <FaIceCream className="text-4xl text-[#4a3b32]" /> },
    { name: "Cup Coffee", icon: <GiCoffeeCup className="text-4xl text-[#4a3b32]" /> },
    { name: "Dessert", icon: <GiCupcake className="text-4xl text-[#4a3b32]" /> },
  ];

  return (
    <div className="bg-[#ccbdab] py-8">
      <div className="container">
        <div className="flex justify-center items-center gap-10 sm:gap-20 flex-wrap">
          {categories.map((item, index) => (
            <div
              key={index}
              data-aos="fade-up"
              data-aos-delay={index * 100}
              className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 duration-200"
            >
              <div className="bg-transparent p-2 rounded-full">
                {item.icon}
              </div>
              <span className="text-sm font-bold text-[#4a3b32]">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
