"use client";

import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { Navbar } from "@/components/Navbar/Navbar";
import { Hero } from "@/components/Hero/Hero";
import { Categories } from "@/components/Categories/Categories";
import { MenuSection } from "@/components/MenuSection/MenuSection";
import { PromoBanner } from "@/components/PromoBanner/PromoBanner";
import { Newsletter } from "@/components/Newsletter/Newsletter";
import { Contact } from "@/components/Contact/Contact";
import { Footer } from "@/components/Footer/Footer";
import { ASSETS } from "@/lib/constants";
import type { MenuItem } from "@/components/MenuSection/MenuSection";

const allMenuItems: MenuItem[] = [
  {
    id: "c1",
    name: "Dalgona Coffee",
    description: "Lorem Ipsum has been the industry's standard dummy text",
    price: "RS. 199",
    image: ASSETS.dalgonaCoffee,
    category: "coffee",
  },
  {
    id: "c2",
    name: "Classic Espresso",
    description: "Lorem Ipsum has been the industry's standard dummy text",
    price: "RS. 149",
    image: ASSETS.dalgonaCoffee, // Mockup has a different image but name is same, using dalgona for now
    category: "coffee",
  },
  {
    id: "c3",
    name: "Ice Coffee",
    description: "Lorem Ipsum has been the industry's standard dummy text",
    price: "RS. 199",
    image: ASSETS.iceCoffee,
    category: "coffee",
  },
  {
    id: "d1",
    name: "Chocolate Cake",
    description: "Lorem Ipsum has been the industry's standard dummy text",
    price: "RS. 299",
    image: ASSETS.chocolateCake,
    category: "dessert",
  },
  {
    id: "d2",
    name: "Gulab Jamun",
    description: "Lorem Ipsum has been the industry's standard dummy text",
    price: "RS. 199",
    image: ASSETS.gulabJamun,
    category: "dessert",
  },
  {
    id: "d3",
    name: "Churros",
    description: "Lorem Ipsum has been the industry's standard dummy text",
    price: "RS. 249",
    image: ASSETS.churros,
    category: "dessert",
  },
];

import { BackToTop } from "@/components/BackToTop/BackToTop";
import { Gallery } from "@/components/Gallery/Gallery";

export default function HomePage() {
  useEffect(() => {
    AOS.init({
      offset: 100,
      duration: 700,
      easing: "ease-in",
      delay: 100,
    });
    AOS.refresh();
  }, []);

  return (
    <div className="bg-[#ccbdab] overflow-x-hidden">
      <Hero />
      <div id="menu">
        <Categories />
        <MenuSection items={allMenuItems} />
      </div>
      <div id="about">
        <PromoBanner />
      </div>
      <div id="gallery" className="bg-[#f3eef0]">
        <Gallery />
      </div>
      <div id="contact">
        <Newsletter />
        <Contact />
      </div>
      <Footer />
      <BackToTop />
    </div>
  );
}
