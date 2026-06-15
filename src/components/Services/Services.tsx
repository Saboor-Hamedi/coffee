"use client";

import Image from "next/image";
export function Services() {
  const staticServices = [
    {
      id: "1",
      name: "Ethically Sourced Beans",
      description: "We partner directly with farmers across the globe to ensure every bean is sustainably grown and ethically harvested, bringing you the purest flavors.",
      image_url: "/coffee2.png",
      action: "Learn More"
    },
    {
      id: "2",
      name: "Expert Roasting",
      description: "Our master roasters carefully monitor every batch to unlock the unique tasting notes of each origin, delivering a perfect cup every time.",
      image_url: "/coffee2.png",
      action: "See Process"
    },
    {
      id: "3",
      name: "Cozy Atmosphere",
      description: "Experience our warm, inviting cafe spaces designed for both focused work sessions and relaxing catch-ups with friends.",
      image_url: "/coffee2.png",
      action: "Visit Us"
    }
  ];

  return (
    <>
      <span id="services" />
      <div className="py-10">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-[#4a3b32] mb-4" data-aos="fade-up">
              Our Services
            </h2>
            <p className="text-[#5a3f31] max-w-2xl mx-auto font-medium" data-aos="fade-up" data-aos-delay="100">
              More than just coffee. Discover what makes our cafe special.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {staticServices.map((service, index) => (
                <div
                  key={service.id}
                  data-aos="fade-up" 
                  data-aos-delay={index * 100}
                  className="bg-[#fdfbfb] rounded-2xl overflow-hidden shadow-lg border border-black/5 flex flex-col group hover:-translate-y-2 transition-transform duration-300 animate-in fade-in zoom-in"
                >
                  <div className="relative h-56 overflow-hidden bg-[#e0d6cb]/20">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10 duration-300"></div>
                    <img
                      src={service.image_url}
                      alt={service.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-[#3d261d] text-xl font-bold mb-3 line-clamp-2 leading-tight">
                      {service.name}
                    </h3>
                    
                    <p className="text-gray-500 text-sm mb-6 line-clamp-3 leading-relaxed flex-1">
                      {service.description}
                    </p>

                    <button className="w-full py-2.5 bg-[#5a3f31]/10 hover:bg-[#5a3f31] text-[#5a3f31] hover:text-white rounded-xl font-bold text-sm transition-colors mt-auto">
                      {service.action}
                    </button>
                  </div>
                </div>
              ))}
            </div>
        </div>
      </div>
    </>
  );
}
