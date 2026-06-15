"use client";

import Image from "next/image";
import { FaHeart } from "react-icons/fa";
import { useCart } from "@/context/CartContext";

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  image_url?: string;
  category?: "coffee" | "dessert";
  shipping_methods?: string[];
}

export function MenuSection() {
  const [activeTab, setActiveTab] = useState<"all" | "coffee" | "dessert">("all");
  const { addToCart } = useCart();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_available", true)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setItems(data);
      }
      setLoading(false);
    };

    fetchProducts();

    const channel = supabase
      .channel('menu-products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredItems = items.filter(
    (item) => activeTab === "all" || item.category === activeTab || (activeTab === "coffee" && !item.category) // default new items to coffee if no category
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
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "all"
              ? "bg-[#5a3f31] text-white"
              : "bg-gray-100 text-[#5a3f31] hover:bg-gray-200"
              }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab("coffee")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "coffee"
              ? "bg-[#5a3f31] text-white"
              : "bg-gray-100 text-[#5a3f31] hover:bg-gray-200"
              }`}
          >
            Coffee
          </button>
          <button
            onClick={() => setActiveTab("dessert")}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "dessert"
              ? "bg-[#5a3f31] text-white"
              : "bg-gray-100 text-[#5a3f31] hover:bg-gray-200"
              }`}
          >
            Desserts
          </button>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-10 h-10 border-4 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center text-gray-500 py-10">No products available.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 place-items-center max-w-[1200px] mx-auto">
            {filteredItems.map((item, index) => (
              <div
                key={item.id}
                className="w-full max-w-[320px] rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group bg-[#e0d6cb] flex flex-col cursor-pointer animate-in fade-in zoom-in duration-500"
              >
                <div className="relative h-64 w-full bg-black">
                  {/* Using standard img instead of Next.js Image to prevent external URL crashes */}
                  <img
                    src={item.image_url || "/coffee2.png"}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 duration-300"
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
                      onClick={(e) => { e.stopPropagation(); addToCart(item as any); }}
                      className="bg-[#5a3f31] hover:bg-[#432d22] text-white text-xs px-4 py-2 rounded-[5px] duration-200 z-10"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
