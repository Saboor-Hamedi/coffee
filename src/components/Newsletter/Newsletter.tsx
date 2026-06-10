"use client";

import { ASSETS } from "@/lib/constants";

export function Newsletter() {
  const bgStyle: React.CSSProperties = {
    backgroundImage: `url(${ASSETS.newsletterBg})`,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
  };

  return (
    <div className="py-20 relative bg-white" style={bgStyle}>
      <div className="container">
        <div className="max-w-2xl mx-auto text-center relative z-10 bg-white/80 backdrop-blur-sm p-8 rounded-2xl">
          <h2 
            data-aos="fade-up"
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Join in and get 15% off!1
          </h2>
          <p 
            data-aos="fade-up"
            data-aos-delay="100"
            className="text-gray-600 mb-8"
          >
            Lorem Ipsum has been the industry's standard dummy text
          </p>
          
          <form 
            data-aos="fade-up"
            data-aos-delay="200"
            className="flex flex-col sm:flex-row gap-4 justify-center"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Subscribed!");
            }}
          >
            <div className="relative flex-1 max-w-md">
              <input 
                type="email" 
                placeholder="✉ Email Address" 
                className="w-full bg-[#bba792] text-white placeholder-white/80 px-6 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4a3b32] font-semibold"
                required
              />
            </div>
            <button 
              type="submit"
              className="bg-[#4a3b32] hover:bg-[#322721] text-white px-8 py-3 rounded-lg font-semibold duration-200 shadow-md"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
