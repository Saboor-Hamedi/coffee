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
        <MenuSection />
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
