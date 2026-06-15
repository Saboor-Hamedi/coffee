"use client";

import { useState } from "react";
import { FaMapMarkerAlt, FaEnvelope, FaPhoneAlt, FaClock, FaCheckCircle } from "react-icons/fa";
import { APP_SLOGAN, ASSETS, CONTACT } from "@/lib/constants";
import { openingHours } from "@/data/opening-hours";

const bgStyle: React.CSSProperties = {
  backgroundImage: `url(${ASSETS.appStoreBg})`,
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
  height: "100%",
  width: "100%",
};

export function Contact() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  return (
    <div id="contact" className="py-14" style={bgStyle}>
      <div className="bg-black/40 min-h-[400px] flex items-center py-10">
        <div className="container">
          <div className="text-center mb-10">
            <h1
              data-aos="fade-up"
              className="text-3xl sm:text-4xl font-bold font-cursive text-white"
            >
              Contact Us
            </h1>
            <p
              data-aos="fade-up"
              data-aos-delay="100"
              className="text-white/70 mt-1 text-sm"
            >
              {APP_SLOGAN}
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div data-aos="fade-right" className="space-y-5 text-white">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-lg">
                  <FaMapMarkerAlt className="text-lg text-primary" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Visit Us</p>
                  <p className="text-white/90 text-sm">{CONTACT.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-lg">
                  <FaEnvelope className="text-lg text-primary" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Email</p>
                  <p className="text-white/90 text-sm">{CONTACT.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-lg">
                  <FaPhoneAlt className="text-lg text-primary" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Phone</p>
                  <p className="text-white/90 text-sm">{CONTACT.phone}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="bg-primary/20 p-2 rounded-lg h-fit">
                  <FaClock className="text-lg text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-white/60 mb-1">Opening Hours</p>
                  <div className="text-white/80 text-xs space-y-0.5">
                    {openingHours.map((item) => (
                      <div key={item.day} className="flex justify-between gap-4">
                        <span>{item.day}</span>
                        <span className="font-medium">{item.hours}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 shadow-lg">
                <iframe
                  title="Coffee Cafe location"
                  src={CONTACT.mapSrc}
                  width="100%"
                  height="200"
                  style={{ border: 0, display: "block", borderRadius: "12px" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
            <form
              data-aos="fade-left"
              onSubmit={async (e) => {
                e.preventDefault();
                setStatus("submitting");
                setErrorMessage("");

                const form = e.currentTarget;
                const formData = new FormData(form);
                const name = formData.get("name") as string;
                const email = formData.get("email") as string;
                const message = formData.get("message") as string;

                const { supabase } = await import("@/lib/supabase");
                const { error } = await supabase.from("contact_messages").insert([
                  { name, email, message }
                ]);

                if (error) {
                  setStatus("error");
                  setErrorMessage(error.message);
                } else {
                  setStatus("success");
                  form.reset();
                  
                  // Reset success message after 5 seconds
                  setTimeout(() => setStatus("idle"), 5000);
                }
              }}
              className="space-y-3 bg-white/10 backdrop-blur-sm p-5 rounded-xl flex flex-col justify-center"
            >
              {status === "success" && (
                <div className="bg-green-500/20 border border-green-500/30 p-3 rounded-lg flex items-center gap-3 text-green-100 mb-2">
                  <FaCheckCircle className="text-green-400 shrink-0" />
                  <p className="text-sm font-medium">Successfully sent message. We will get back to you soon!</p>
                </div>
              )}
              {status === "error" && (
                <div className="bg-red-500/20 border border-red-500/30 p-3 rounded-lg text-red-100 mb-2 text-sm">
                  Failed to send message: {errorMessage}
                </div>
              )}
              <div>
                <label htmlFor="contact-name" className="sr-only">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  required
                  disabled={status === "submitting"}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/15 text-white placeholder-white/50 border border-white/15 focus:outline-none focus:ring-2 focus:ring-primary text-sm disabled:opacity-50"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="sr-only">
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  required
                  disabled={status === "submitting"}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/15 text-white placeholder-white/50 border border-white/15 focus:outline-none focus:ring-2 focus:ring-primary text-sm disabled:opacity-50"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="sr-only">
                  Your Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  name="message"
                  placeholder="Your Message"
                  required
                  disabled={status === "submitting"}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/15 text-white placeholder-white/50 border border-white/15 focus:outline-none focus:ring-2 focus:ring-primary text-sm resize-none disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full bg-gradient-to-r from-primary to-secondary text-white py-2.5 px-6 rounded-lg hover:scale-[1.02] duration-200 font-semibold text-sm disabled:opacity-70 disabled:hover:scale-100"
              >
                {status === "submitting" ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
