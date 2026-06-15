"use client";

import { FaTimes, FaTrash, FaPlus, FaMinus } from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { SiWhatsapp } from "react-icons/si";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cartItems, cartTotal, removeFromCart, updateQuantity } = useCart();
  const [whatsappNumber, setWhatsappNumber] = useState("62895365910015"); // Fallback

  useEffect(() => {
    if (isOpen) {
      const fetchStoreSettings = async () => {
        const { data } = await supabase
          .from("store_settings")
          .select("whatsapp_number")
          .eq("id", 1)
          .single();
        if (data && data.whatsapp_number) {
          setWhatsappNumber(data.whatsapp_number);
        }
      };
      fetchStoreSettings();
    }
  }, [isOpen]);
  
  const generateWhatsAppLink = () => {
    let message = "Hello! I would like to order:\n\n";
    cartItems.forEach((item) => {
      message += `- ${item.quantity}x ${item.name} (${item.price})\n`;
    });
    message += `\n*Total: Rp ${cartTotal.toLocaleString('id-ID')}*\n\nPlease confirm my order.`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-[90%] sm:w-[400px] bg-white z-[70] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-gray-900 tracking-tight">Your Cart</h2>
            <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full">{cartItems.length}</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
          >
            <FaTimes size={16} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center text-gray-400 py-16 flex flex-col items-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <FaTimes className="text-gray-300" size={24} />
              </div>
              <p className="text-sm font-medium text-gray-500">Your cart is empty.</p>
              <p className="text-xs mt-1">Looks like you haven't made a choice yet.</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 items-center bg-white group">
                <div className="relative w-16 h-16 rounded-md overflow-hidden bg-gray-50 shrink-0 border border-gray-100 p-1">
                  {/* Swapped item.image with item.image_url and using standard img to prevent crashes */}
                  <img src={item.image_url || '/coffee2.png'} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-sm text-gray-900 leading-tight truncate pr-2">{item.name}</h3>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 rounded-md transition-colors flex items-center justify-center"
                      title="Remove item"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                  <p className="text-gray-500 font-medium text-xs mb-2">{item.price}</p>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 w-fit rounded-md px-1 py-0.5">
                    <button onClick={() => updateQuantity(item.id, -1)} className="text-gray-500 hover:text-gray-900 p-1"><FaMinus size={8} /></button>
                    <span className="text-xs font-semibold text-gray-900 w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="text-gray-500 hover:text-gray-900 p-1"><FaPlus size={8} /></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Checkout */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-gray-50/50">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">Rp {cartTotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className="text-sm font-bold text-gray-900">Estimated Total</span>
                <span className="text-lg font-bold text-gray-900">Rp {cartTotal.toLocaleString('id-ID')}</span>
              </div>
            </div>
            
            <div className="flex flex-col gap-2.5">
              <Link 
                href="/checkout"
                onClick={onClose}
                className="w-full bg-[#5a3f31] hover:bg-[#432d22] text-white py-2.5 rounded-md font-medium text-sm text-center transition-colors shadow-sm"
              >
                Proceed to Checkout
              </Link>
              
              <a 
                href={generateWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-white hover:bg-gray-50 text-[#128C7E] border border-gray-200 py-2.5 rounded-md font-medium text-sm text-center transition-colors shadow-sm flex justify-center items-center gap-2"
              >
                <SiWhatsapp size={16} />
                Order via WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
