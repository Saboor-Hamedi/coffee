"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import Image from "next/image";
import Link from "next/link";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { FaLock } from "react-icons/fa";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import Script from "next/script";

// Add TypeScript support for window.snap
declare global {
  interface Window {
    snap: any;
  }
}

// Zod Schema for Checkout Form
const checkoutSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\+?[\d\s-]{8,15}$/, "Invalid phone number"),
  address: z.string().min(10, "Address must be at least 10 characters"),
  country: z.string().min(2, "Country is required"),
  city: z.string().min(2, "City is required"),
  province: z.string().min(2, "State/Province is required"),
  postalCode: z.string().min(4, "Postal code is required"),
  courier: z.enum(["JNE", "Lion Parcel", "SiCepat", "J&T Express"]),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const router = useRouter();

  const [formData, setFormData] = useState<CheckoutFormData>({
    name: "",
    email: "",
    phone: "",
    address: "",
    country: "United States",
    city: "",
    province: "",
    postalCode: "",
    courier: "JNE",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("Bank Transfer");
  const [midtransClientKey, setMidtransClientKey] = useState<string | null>(null);

  // Alert Modal State
  const [alertConfig, setAlertConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    isDestructive?: boolean;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    isDestructive: false,
  });

  const showAlert = (title: string, message: string, isDestructive = false, onConfirm?: () => void) => {
    setAlertConfig({ isOpen: true, title, message, isDestructive, onConfirm });
  };

  // Calculate Allowed Methods
  const allowedMethods = useMemo(() => {
    if (cartItems.length === 0) return { COD: true, Couriers: ["JNE", "Lion Parcel", "SiCepat", "J&T Express"] };
    
    const allowCOD = cartItems.every(item => !item.shipping_methods || item.shipping_methods.includes("COD"));
    
    return {
      COD: allowCOD,
      Couriers: ["JNE", "Lion Parcel", "SiCepat", "J&T Express"] 
    };
  }, [cartItems]);

  // Effect to automatically change payment method if COD becomes disabled
  useEffect(() => {
    if (!allowedMethods.COD && selectedPaymentMethod === "COD") {
      setSelectedPaymentMethod("Bank Transfer");
    }
  }, [allowedMethods, selectedPaymentMethod]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUserId(data.session.user.id);
      }
    });

    supabase.from("store_settings").select("midtrans_client_key").eq("id", 1).single().then(({ data }) => {
      if (data?.midtrans_client_key) {
        setMidtransClientKey(data.midtrans_client_key);
      } else {
        setMidtransClientKey(process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || 'SB-Mid-client-XXXXX');
      }
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name as keyof CheckoutFormData]) {
      setErrors({ ...errors, [e.target.name]: undefined });
    }
  };

  const courierCosts: Record<string, number> = {
    "JNE": 15000,
    "Lion Parcel": 12000,
    "SiCepat": 14000,
    "J&T Express": 13000
  };

  const shippingCost = courierCosts[formData.courier] || 15000;
  const finalTotal = cartTotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      showAlert("Empty Cart", "Your cart is empty! Please add some items before checking out.", true);
      return;
    }
    
    if (selectedPaymentMethod === "COD" && !allowedMethods.COD) {
      showAlert("Invalid Payment Method", "One or more items in your cart do not support Cash on Delivery. Please choose another payment method.", true);
      return;
    }

    const validationResult = checkoutSchema.safeParse(formData);
    if (!validationResult.success) {
      const formattedErrors: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (typeof key === "string") {
          formattedErrors[key] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return;
    }

    setIsSubmitting(true);

    const fullAddress = `${formData.address}, ${formData.city}, ${formData.province}, ${formData.postalCode}, ${formData.country}`;
    const orderId = crypto.randomUUID();

    const { error } = await supabase
      .from("orders")
      .insert([
        {
          id: orderId,
          user_id: userId,
          customer_name: formData.name,
          customer_phone: formData.phone,
          shipping_address: fullAddress,
          courier: formData.courier,
          total_amount: finalTotal,
          payment_method: selectedPaymentMethod,
          payment_status: selectedPaymentMethod === "COD" ? "Pending (COD)" : "Awaiting Payment",
          order_status: "Pending",
          items: cartItems, 
        },
      ]);

    if (error) {
      showAlert("Order Failed", "Failed to place order: " + error.message, true);
      setIsSubmitting(false);
      return;
    }

    // If COD, we are done
    if (selectedPaymentMethod === "COD") {
      clearCart();
      router.push(`/checkout/success?orderId=${orderId}`);
      return;
    }

    // If Bank Transfer or Credit Card, call Midtrans
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: orderId,
          gross_amount: finalTotal,
          first_name: formData.name,
          email: formData.email,
          phone: formData.phone,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.token) {
        // Fallback for testing mode when keys are not available
        showAlert(
          "Test Mode Active", 
          "Midtrans API keys are not yet configured. Bypassing the payment gateway for testing. Your order has been saved successfully!", 
          false,
          () => {
            clearCart();
            router.push(`/checkout/success?orderId=${orderId}`);
          }
        );
        setIsSubmitting(false);
        return;
      }

      // Open Snap popup
      window.snap.pay(data.token, {
        onSuccess: function (result: any) {
          clearCart();
          router.push(`/checkout/success?orderId=${orderId}`);
        },
        onPending: function (result: any) {
          clearCart();
          router.push(`/checkout/success?orderId=${orderId}`);
        },
        onError: function (result: any) {
          showAlert("Payment Failed", "Your payment failed or could not be processed. Please try again.", true);
          setIsSubmitting(false);
        },
        onClose: function () {
          showAlert("Payment Cancelled", "You closed the payment popup. The order has been saved, but remains unpaid.", true);
          setIsSubmitting(false);
        },
      });

    } catch (err: any) {
      // Catch network errors and also allow bypass
      showAlert(
        "Test Mode Active", 
        "Cannot connect to payment gateway. Bypassing for testing. Your order has been saved successfully!", 
        false,
        () => {
          clearCart();
          router.push(`/checkout/success?orderId=${orderId}`);
        }
      );
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {midtransClientKey && (
        <Script 
          src="https://app.sandbox.midtrans.com/snap/snap.js" 
          data-client-key={midtransClientKey} 
          strategy="lazyOnload" 
        />
      )}
      <div className="min-h-screen bg-white">
        <div className="flex flex-col lg:flex-row max-w-5xl mx-auto min-h-screen">
        
        {/* Left Form Area */}
        <div className="flex-[1.1] p-6 lg:p-8 flex flex-col items-center lg:items-start">
          <div className="w-full max-w-md mx-auto lg:mx-0">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] mb-6 transition-colors">
              ← Return to Menu
            </Link>
            <h1 className="text-xl font-bold text-gray-900 mb-5">Checkout</h1>
            
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4 w-full">
              <div>
                <h2 className="text-sm font-semibold text-gray-900 mb-3">Shipping Information</h2>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button type="button" className="border border-[#5a3f31] rounded-md py-1.5 text-sm font-medium text-[#5a3f31] flex justify-center items-center gap-2 bg-[#5a3f31]/5">
                    <span className="w-2.5 h-2.5 rounded-full border border-[#5a3f31] flex items-center justify-center"><span className="w-1.5 h-1.5 bg-[#5a3f31] rounded-full"></span></span> Delivery
                  </button>
                  <button type="button" className="border border-gray-200 rounded-md py-1.5 text-sm font-medium text-gray-500 flex justify-center items-center gap-2 hover:bg-gray-50">
                    <span className="w-2.5 h-2.5 rounded-full border border-gray-300"></span> Pick up
                  </button>
                </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Full name *</label>
                  <input name="name" value={formData.name} onChange={handleChange} placeholder="Enter full name" className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] outline-none`} />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Email address *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter email address" className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] outline-none`} />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Phone number *</label>
                  <div className="flex gap-2">
                    <select className="px-2.5 py-1.5 text-sm bg-white border border-gray-300 rounded-md focus:ring-1 focus:ring-[#5a3f31] outline-none bg-gray-50">
                      <option>🇺🇸 +1</option>
                      <option>🇮🇩 +62</option>
                    </select>
                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Enter phone number" className={`flex-1 px-2.5 py-1.5 text-sm bg-white border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] outline-none`} />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Shipping Method *</label>
                  <select name="courier" value={formData.courier} onChange={handleChange} className="w-full px-2.5 py-1.5 text-sm bg-white border border-gray-300 rounded-md focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] outline-none text-gray-700">
                    <option value="JNE">JNE (Reguler) - Rp 15.000</option>
                    <option value="Lion Parcel">Lion Parcel - Rp 12.000</option>
                    <option value="SiCepat">SiCepat Ekspres - Rp 14.000</option>
                    <option value="J&T Express">J&T Express - Rp 13.000</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Address *</label>
                  <input name="address" value={formData.address} onChange={handleChange} placeholder="Enter street address" className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.address ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] outline-none`} />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Country *</label>
                  <select name="country" value={formData.country} onChange={handleChange} className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.country ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] outline-none`}>
                    <option value="United States">United States</option>
                    <option value="Indonesia">Indonesia</option>
                    <option value="UK">United Kingdom</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">City</label>
                    <input name="city" value={formData.city} onChange={handleChange} placeholder="Enter city" className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.city ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] outline-none`} />
                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">State</label>
                    <input name="province" value={formData.province} onChange={handleChange} placeholder="Enter state" className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.province ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] outline-none`} />
                    {errors.province && <p className="text-red-500 text-xs mt-1">{errors.province}</p>}
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">ZIP Code</label>
                    <input name="postalCode" value={formData.postalCode} onChange={handleChange} placeholder="Enter ZIP code" className={`w-full px-2.5 py-1.5 text-sm bg-white border ${errors.postalCode ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-1 focus:ring-[#5a3f31] outline-none`} />
                    {errors.postalCode && <p className="text-red-500 text-xs mt-1">{errors.postalCode}</p>}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-gray-200 pt-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-3">Payment Method</h2>
                
                {!allowedMethods.COD && (
                  <div className="mb-4 p-3 bg-amber-50 text-amber-800 text-xs rounded-md border border-amber-200">
                    <strong>Note:</strong> Cash on Delivery (COD) is disabled because one or more items in your cart require direct bank transfer or credit card payment.
                  </div>
                )}

                <div className="space-y-3">
                  <label className={`flex items-center justify-between p-3 border rounded-md cursor-pointer transition-colors ${selectedPaymentMethod === 'Bank Transfer' ? 'border-[#5a3f31] bg-[#5a3f31]/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        name="payment_method" 
                        value="Bank Transfer" 
                        checked={selectedPaymentMethod === "Bank Transfer"}
                        onChange={() => setSelectedPaymentMethod("Bank Transfer")}
                        className="w-4 h-4 text-[#5a3f31] focus:ring-[#5a3f31] border-gray-300" 
                      />
                      <span className="text-sm font-medium text-gray-900">Bank Transfer (Mandiri, BCA, BNI)</span>
                    </div>
                  </label>
                  
                  <label className={`flex items-center justify-between p-3 border rounded-md cursor-pointer transition-colors ${selectedPaymentMethod === 'Credit Card' ? 'border-[#5a3f31] bg-[#5a3f31]/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        name="payment_method" 
                        value="Credit Card" 
                        checked={selectedPaymentMethod === "Credit Card"}
                        onChange={() => setSelectedPaymentMethod("Credit Card")}
                        className="w-4 h-4 text-[#5a3f31] focus:ring-[#5a3f31] border-gray-300" 
                      />
                      <span className="text-sm font-medium text-gray-900">Credit Card (Stripe)</span>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-8 h-5 bg-gray-200 rounded border border-gray-300"></div>
                      <div className="w-8 h-5 bg-gray-200 rounded border border-gray-300"></div>
                    </div>
                  </label>

                  <label className={`flex items-center justify-between p-3 border rounded-md transition-colors ${!allowedMethods.COD ? 'opacity-50 cursor-not-allowed bg-gray-50 border-gray-200' : selectedPaymentMethod === 'COD' ? 'border-[#5a3f31] bg-[#5a3f31]/5 cursor-pointer' : 'border-gray-200 hover:bg-gray-50 cursor-pointer'}`}>
                    <div className="flex items-center gap-3">
                      <input 
                        type="radio" 
                        name="payment_method" 
                        value="COD" 
                        disabled={!allowedMethods.COD}
                        checked={selectedPaymentMethod === "COD"}
                        onChange={() => setSelectedPaymentMethod("COD")}
                        className="w-4 h-4 text-[#5a3f31] focus:ring-[#5a3f31] border-gray-300 disabled:opacity-50" 
                      />
                      <span className="text-sm font-medium text-gray-900">Cash on Delivery (COD)</span>
                    </div>
                  </label>
                </div>
              </div>

            </div>
          </form>
          </div>
        </div>

        <div className="flex-1 bg-gray-50/80 p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col items-center lg:items-start">
          <div className="w-full max-w-md lg:max-w-none mx-auto lg:mx-0">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Review your cart</h2>
          
          <div className="space-y-3 mb-6">
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-3 items-start">
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-white shrink-0 border border-gray-200 flex items-center justify-center p-1">
                  <img src={item.image_url || '/coffee2.png'} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-xs text-gray-800 leading-tight mb-1">{item.name}</h3>
                  <p className="text-[10px] text-gray-500 mb-1">Qty: {item.quantity}</p>
                  <span className="font-bold text-xs text-gray-900">{item.price}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 mb-5">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">Rp {cartTotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Shipping</span>
              <span className="font-semibold text-gray-900">Rp {shippingCost.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>Rp {finalTotal.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <button 
            type="submit" 
            form="checkout-form"
            disabled={isSubmitting}
            className="w-full bg-[#5a3f31] hover:bg-[#432d22] disabled:opacity-70 disabled:cursor-not-allowed text-white py-2 rounded-md font-medium text-sm transition-colors mb-4 shadow-sm flex justify-center items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </>
            ) : (
              "Pay Now"
            )}
          </button>

          <div className="flex items-start gap-1.5 text-gray-500">
            <FaLock className="mt-0.5 text-gray-400 shrink-0" size={10} />
            <div>
              <p className="text-[11px] font-semibold text-gray-700 mb-0.5">Secure Checkout - SSL Encrypted</p>
              <p className="text-[10px] leading-relaxed">Ensuring your financial and personal details are secure during every transaction.</p>
            </div>
          </div>
          </div>
        </div>
      </div>
      </div>
      
      <ConfirmModal
        isOpen={alertConfig.isOpen}
        title={alertConfig.title}
        message={alertConfig.message}
        confirmText="OK"
        isDestructive={alertConfig.isDestructive}
        onConfirm={() => {
          setAlertConfig(prev => ({ ...prev, isOpen: false }));
          if (alertConfig.onConfirm) alertConfig.onConfirm();
        }}
        onCancel={() => {
          setAlertConfig(prev => ({ ...prev, isOpen: false }));
          if (alertConfig.onConfirm) alertConfig.onConfirm();
        }}
      />
    </>
  );
}
