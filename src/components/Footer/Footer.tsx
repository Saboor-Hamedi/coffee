"use client";

import { footerLinks } from "@/data/footer";
import { APP_SLOGAN, ASSETS, CONTACT } from "@/lib/constants";
import { FaPaperPlane } from "react-icons/fa";

const bgImageStyle: React.CSSProperties = {
  backgroundImage: `url(${ASSETS.footerBg})`,
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
  backgroundColor: "#270c03",
  width: "100%",
};

export function Footer() {
  return (
    <div style={bgImageStyle} className="text-white">
      <div className="bg-black/60 min-h-[400px]">
        <div className="container grid sm:grid-cols-2 md:grid-cols-4 pb-20 pt-5 gap-4">
          <div className="py-8 px-4">
            <a
              href="#"
              className="font-semibold tracking-widest text-2xl sm:text-3xl font-cursive"
            >
              Coffee Cafe
            </a>
            <p className="pt-4 text-white/80 text-sm">{APP_SLOGAN}</p>
          </div>
          <div className="py-8 px-4">
            <h2 className="text-xl font-semibold mb-3">Quick Links</h2>
            <ul className="space-y-3">
              {footerLinks.map((item, index) => (
                <li key={index}>
                  <a
                    href={item.link}
                    className="inline-block text-white/80 hover:text-white transition-colors"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="py-8 px-4">
            <h2 className="text-xl font-semibold mb-3">Contact</h2>
            <p className="text-white/70 text-sm mb-1">{CONTACT.address}</p>
            <p className="text-white/70 text-sm mb-1">{CONTACT.email}</p>
            <p className="text-white/70 text-sm">{CONTACT.phone}</p>
          </div>
          <div className="py-8 px-4">
            <h2 className="text-xl font-semibold mb-3">Newsletter</h2>
            <p className="text-sm text-white/70 mb-3">
              Stay up to date with our latest offers.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                name="email"
                placeholder="Your email"
                required
                className="w-full px-3 py-2 rounded-l-lg text-gray-800 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary/80 px-3 py-2 rounded-r-lg duration-200"
              >
                <FaPaperPlane />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
