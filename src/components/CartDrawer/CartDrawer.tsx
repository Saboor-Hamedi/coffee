"use client";

import { FaTimes, FaTrash, FaPlus, FaMinus } from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cartItems, cartTotal, removeFromCart, updateQuantity } = useCart();

  // WhatsApp configuration
  const WHATSAPP_NUMBER = "62895365910015"; // Removed the +, standard international format for wa.me
  
  const generateWhatsAppLink = () => {
    let message = "Hello! I would like to order:\n\n";
    cartItems.forEach((item) => {
      message += `- ${item.quantity}x ${item.name} (${item.price})\n`;
    });
    message += `\n*Total: RS. ${cartTotal}*\n\nPlease confirm my order.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-[90%] sm:w-[400px] bg-[#fdfbfb] z-[70] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-black/5">
          <h2 className="text-xl font-bold text-[#5a3411]">Your Cart</h2>
          <button 
            onClick={onClose}
            className="p-2 text-[#8c6b5d] hover:text-[#5a3411] hover:bg-[#684120]/10 rounded-full transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cartItems.length === 0 ? (
            <div className="text-center text-[#8c6b5d] py-10">
              <p>Your cart is empty.</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 items-center bg-white p-3 rounded-2xl border border-black/5 shadow-sm">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-black/5 shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#5a3411] leading-tight mb-1">{item.name}</h3>
                  <p className="text-[#8c6b5d] font-medium text-sm">{item.price}</p>
                  <div className="flex items-center gap-3 mt-2 bg-[#f3eef0] w-fit rounded-lg px-2 py-1">
                    <button onClick={() => updateQuantity(item.id, -1)} className="text-[#5a3411] hover:text-[#684120] p-1"><FaMinus size={10} /></button>
                    <span className="text-xs font-bold text-[#5a3411] w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="text-[#5a3411] hover:text-[#684120] p-1"><FaPlus size={10} /></button>
                  </div>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                >
                  <FaTrash size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer / Checkout */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-black/5 bg-white">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[#8c6b5d] font-medium">Subtotal</span>
              <span className="text-xl font-bold text-[#5a3411]">RS. {cartTotal}</span>
            </div>
            <p className="text-xs text-[#8c6b5d] mb-4">Taxes and shipping calculated at checkout.</p>
            
            <div className="flex flex-col gap-3">
              <a 
                href={generateWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-3.5 rounded-xl font-bold text-center transition-colors shadow-sm"
              >
                Order via WhatsApp
              </a>
              
              <Link 
                href="/checkout"
                onClick={onClose}
                className="w-full bg-[#5a3411] hover:bg-[#43260c] text-white py-3.5 rounded-xl font-bold text-center transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
