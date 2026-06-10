"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  image_url: string;
  aos_delay: string;
}

export function Services() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_available", true)
        .order("created_at", { ascending: true });

      if (!error && data) {
        setProducts(data);
      }
      setLoading(false);
    };

    fetchProducts();
    
    const channel = supabase
      .channel('public:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <>
      <span id="services" />
      <div className="py-10">
        <div className="container">
          <div className="text-center mb-20">
            <h1 className="text-4xl font-bold font-cursive text-gray-800">
              Our Menu
            </h1>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center text-gray-500">No menu items available right now.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 md:gap-5 place-items-center">
              {products.map((product) => (
                <div
                  key={product.id}
                  data-aos="fade-up"
                  data-aos-delay={product.aos_delay || "100"}
                  className="rounded-2xl bg-white hover:bg-primary hover:text-white relative shadow-xl duration-500 group w-full max-w-[300px]"
                >
                  <div className="h-[122px]">
                    <Image
                      src={product.image_url || "/coffee2.png"}
                      alt={product.name}
                      width={200}
                      height={122}
                      className="max-w-[200px] block mx-auto transform -translate-y-14 group-hover:scale-105 group-hover:rotate-6 duration-300 object-contain"
                    />
                  </div>
                  <div className="p-4 text-center">
                    <h2 className="text-xl font-bold">{product.name}</h2>
                    <p className="text-gray-500 group-hover:text-white duration-300 text-sm line-clamp-2 mt-1">
                      {product.description}
                    </p>
                    <p className="text-lg font-bold text-primary group-hover:text-white mt-2">
                      {product.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
