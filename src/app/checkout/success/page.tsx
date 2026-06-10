"use client";

import { useSearchParams } from "next/navigation";
import { FaCheckCircle, FaCopy, FaClock, FaTimesCircle } from "react-icons/fa";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { supabase } from "@/lib/supabase";

function SuccessContent() {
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
      // Fetch order details via secure RPC (so guests can see their own receipt without opening the table to everyone)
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
      <div className="w-full max-w-xl mx-auto text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-[#5a3f31] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 text-sm">Loading your order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="w-full max-w-xl mx-auto text-center pt-16">
        <FaTimesCircle className="text-red-500 text-5xl mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h1>
        <p className="text-gray-500 text-sm mb-6">We couldn't find this order. It may have expired or the ID is incorrect.</p>
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] transition-colors">
          ← Return to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto pt-8 md:pt-16 pb-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          {isExpired ? (
            <FaTimesCircle className="text-red-500 text-2xl" />
          ) : (
            <FaCheckCircle className="text-[#5a3f31] text-2xl" />
          )}
          <h1 className="text-xl font-bold text-gray-900">
            {isExpired ? "Order Expired" : "Order Placed Successfully"}
          </h1>
        </div>
        
        <p className="text-gray-500 text-sm">
          Your order <span className="font-semibold text-gray-900">#{orderId?.slice(0,8)}</span> has been recorded. 
          {!isExpired && " Please complete your payment before the timer runs out."}
        </p>
      </div>

      {/* Countdown Timer */}
      {!isExpired && (
        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-500 mb-2">Time Remaining</label>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md font-mono text-lg font-bold tracking-wider border border-[#5a3f31]/20 bg-[#5a3f31]/5 text-[#5a3f31]">
            <FaClock className="animate-pulse text-sm" />
            {timeLeft}
          </div>
        </div>
      )}

      {isExpired && (
        <div className="bg-red-50 border border-red-100 rounded-md p-4 mb-6 text-left">
          <p className="text-red-700 text-xs leading-relaxed">This order has exceeded the 24-hour payment window and has been automatically cancelled. Please place a new order if you still wish to purchase these items.</p>
        </div>
      )}

      {!isExpired && (
        <div className="bg-gray-50/80 border border-gray-200 rounded-lg p-5 mb-8">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Payment Details</h2>
          
          <div className="space-y-3 mb-5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Total Amount</span>
              <span className="font-bold text-gray-900">RS. {Number(order.total_amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Bank Transfer</span>
              <span className="font-semibold text-gray-900">BCA Virtual Account</span>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <span className="block text-xs font-medium text-gray-500 mb-2">Virtual Account Number</span>
            <div className="flex items-center justify-between bg-white border border-gray-200 rounded-md px-3 py-2">
              <span className="font-mono text-base font-bold tracking-widest text-[#5a3f31]">{vaNumber}</span>
              <button 
                onClick={copyToClipboard}
                className="text-[#5a3f31] hover:text-[#432d22] transition-colors flex items-center gap-1.5 text-xs font-semibold"
              >
                <FaCopy /> {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 mb-8 leading-relaxed">
        {!isExpired && "After payment is completed, we will immediately process your order for shipping via your chosen courier."}
      </p>

      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] transition-colors">
        ← Return to Menu
      </Link>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-white px-6 md:px-12">
      <Suspense fallback={
        <div className="w-full max-w-xl mx-auto pt-16 text-center flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-2 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
