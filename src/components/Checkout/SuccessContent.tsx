"use client";

import { useSearchParams } from "next/navigation";
import { FaCheckCircle, FaCopy, FaClock, FaTimesCircle, FaLock } from "react-icons/fa";
import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

export default function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [copied, setCopied] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<string>("24:00:00");
  const [isExpired, setIsExpired] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fake Indonesian VA number logic based on phone number + bank code
  const vaNumber = order ? `3901 ${order.customer_phone.replace(/\D/g, '')}` : "3901 0000 0000";

  useEffect(() => {
    async function fetchData() {
      if (orderId) {
        const { data: orderData } = await supabase.rpc('get_order_details', { p_order_id: orderId });
        if (orderData && orderData.length > 0) {
          setOrder(orderData[0]);
        }
      }
      setLoading(false);
    }
    fetchData();
  }, [orderId]);

  useEffect(() => {
    if (!order || order.payment_status !== 'Awaiting Payment') return;

    const updateTimer = () => {
      const created = new Date(order.created_at).getTime();
      const expiresAt = created + 24 * 60 * 60 * 1000;
      const now = new Date().getTime();
      const distance = expiresAt - now;

      if (distance < 0) {
        setIsExpired(true);
        setTimeLeft("00:00:00");
      } else {
        const hours = Math.floor(distance / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [order]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(vaNumber.replace(/\s/g, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col md:flex-row max-w-5xl mx-auto min-h-screen items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#5a3f31] border-t-transparent rounded-full animate-spin mb-4"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col md:flex-row max-w-5xl mx-auto min-h-screen">
        <div className="flex-[1.1] p-6 md:p-8">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] mb-6 transition-colors">
            ← Return to Menu
          </Link>
          <div className="pt-8">
            <FaTimesCircle className="text-red-500 text-3xl mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h1>
            <p className="text-gray-500 text-sm">We couldn't find this order. It may have expired or the ID is incorrect.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse lg:flex-row max-w-5xl mx-auto min-h-screen">
      {/* Left Area (Success Message & Payment Details) */}
      <div className="flex-[1.1] p-6 lg:p-8 flex flex-col items-center lg:items-start text-center lg:text-left">
        <div className="w-full max-w-md mx-auto lg:mx-0 flex flex-col items-center lg:items-start">
          <Link href="/" className="inline-flex items-center justify-center lg:justify-start gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] mb-6 transition-colors w-full">
            ← Return to Menu
          </Link>
          
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-2 w-full">
            {isExpired ? (
              <FaTimesCircle className="text-red-500 text-xl" />
            ) : (
              <FaCheckCircle className="text-[#5a3f31] text-xl" />
            )}
            <h1 className="text-xl font-bold text-gray-900">
              {isExpired ? "Order Expired" : "Order Placed Successfully"}
            </h1>
          </div>
          
          <p className="text-gray-500 text-xs mb-8">
            Order <span className="font-semibold text-gray-900">#{orderId?.slice(0,8)}</span> has been recorded. 
            {!isExpired && order.payment_method !== 'COD' && " Please complete your payment before the timer runs out."}
            {!isExpired && order.payment_method === 'COD' && " We are preparing your order for delivery."}
          </p>

          {!isExpired && order.payment_method !== 'COD' && (
            <div className="mb-6 w-full flex flex-col items-center lg:items-start">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Time Remaining</label>
              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md font-mono text-sm font-bold tracking-wider border border-[#5a3f31]/20 bg-[#5a3f31]/5 text-[#5a3f31]">
                <FaClock className="animate-pulse" size={12} />
                {timeLeft}
              </div>
            </div>
          )}

          {isExpired && (
            <div className="bg-red-50 border border-red-100 rounded-md p-3 mb-6 w-full">
              <p className="text-red-700 text-[11px] leading-relaxed">This order has exceeded the 24-hour payment window and has been automatically cancelled. Please place a new order if you still wish to purchase these items.</p>
            </div>
          )}

          {!isExpired && (
            <div className="w-full text-left">
              <h2 className="text-sm font-semibold text-gray-900 mb-3 text-center lg:text-left">Payment Details</h2>
              <div className="bg-white border border-gray-200 rounded-md p-4 mb-4">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Total Amount</span>
                    <span className="font-bold text-gray-900">Rp {Number(order.total_amount).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">{order.payment_method === 'COD' ? 'Payment Method' : 'Bank Transfer'}</span>
                    <span className="font-semibold text-gray-900">{order.payment_method === 'COD' ? 'Cash on Delivery' : 'BCA Virtual Account'}</span>
                  </div>
                </div>

                {order.payment_method !== 'COD' && (
                  <div className="pt-3 border-t border-gray-100">
                    <span className="block text-[11px] font-medium text-gray-500 mb-1.5 text-center lg:text-left">Virtual Account Number</span>
                    <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5">
                      <span className="font-mono text-sm font-bold tracking-widest text-[#5a3f31]">{vaNumber}</span>
                      <button 
                        onClick={copyToClipboard}
                        className="text-[#5a3f31] hover:text-[#432d22] transition-colors flex items-center gap-1.5 text-[11px] font-semibold bg-white border border-gray-200 px-2 py-1 rounded"
                      >
                        <FaCopy size={10} /> {copied ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-gray-400 leading-relaxed text-center lg:text-left">
                {order.payment_method === 'COD' 
                  ? 'Your order will be shipped soon. Please prepare exact cash for the delivery courier.'
                  : 'After payment is completed, we will immediately process your order for shipping via your chosen courier.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Right Area (Order Summary) */}
      <div className="flex-1 bg-gray-50/80 p-6 lg:p-8 border-b lg:border-b-0 lg:border-l border-gray-200 flex flex-col items-center lg:items-start">
        <div className="w-full max-w-md lg:max-w-none mx-auto lg:mx-0">
          <h2 className="text-sm font-semibold text-gray-900 mb-5 text-center lg:text-left">Order Summary</h2>
          
          <div className="space-y-3 mb-6">
            {order.items?.map((item: any, index: number) => (
              <div key={index} className="flex gap-3 items-start">
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-white shrink-0 border border-gray-200 flex items-center justify-center p-1">
                  <img src={item.image_url || '/coffee_logo.png'} alt={item.name} className="w-full h-full object-contain" />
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
              <span>Shipping ({order.courier})</span>
              <span className="font-semibold text-gray-900">Included</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>Rp {Number(order.total_amount).toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div className="flex items-start gap-1.5 text-gray-500">
            <FaLock className="mt-0.5 text-gray-400 shrink-0" size={10} />
            <div>
              <p className="text-[11px] font-semibold text-gray-700 mb-0.5">Secure Checkout - SSL Encrypted</p>
              <p className="text-[10px] leading-relaxed">Your order details are secure.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
