"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { FaArrowLeft, FaBox, FaUser, FaTruck, FaCreditCard, FaCheckCircle, FaClock, FaTimesCircle } from "react-icons/fa";

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  image_url?: string;
}

interface OrderDetail {
  id: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  courier: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  items: OrderItem[];
  created_at: string;
}

const statusStyles: Record<string, string> = {
  "Awaiting Payment": "bg-orange-50 text-orange-600 border-orange-200",
  "Paid": "bg-green-50 text-green-600 border-green-200",
  "Pending (COD)": "bg-blue-50 text-blue-600 border-blue-200",
  "Failed": "bg-red-50 text-red-600 border-red-200",
  "Pending Verification": "bg-yellow-50 text-yellow-600 border-yellow-200",
};

const orderStatusStyles: Record<string, string> = {
  "Pending": "bg-gray-50 text-gray-600 border-gray-200",
  "Processing": "bg-blue-50 text-blue-600 border-blue-200",
  "Shipped": "bg-purple-50 text-purple-600 border-purple-200",
  "Delivered": "bg-green-50 text-green-600 border-green-200",
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.rpc("get_order_details", { p_order_id: id }).then(({ data, error }) => {
      if (error || !data || data.length === 0) {
        setError(true);
      } else {
        setOrder(data[0] as OrderDetail);
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[#5a3f31] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-[#8c6b5d]">Loading order...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] mb-8 transition-colors">
          <FaArrowLeft size={10} /> Back to Dashboard
        </Link>
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <FaTimesCircle className="text-red-400 text-4xl mb-4" />
          <h2 className="text-lg font-bold text-gray-900 mb-1">Order Not Found</h2>
          <p className="text-sm text-gray-500">This order doesn't exist or you don't have permission to view it.</p>
        </div>
      </div>
    );
  }

  const totalItems = order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const subtotal = order.items?.reduce((sum, i) => sum + (i.price * i.quantity), 0) || 0;

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-8 space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-[#5a3f31] transition-colors">
        <FaArrowLeft size={10} /> Back to Dashboard
      </Link>

      {/* Order Header */}
      <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              Order <span className="font-mono text-[#5a3f31]">#{order.id.slice(0, 8)}</span>
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Placed on {new Date(order.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${statusStyles[order.payment_status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
              {order.payment_status === "Awaiting Payment" ? <FaClock size={10} /> : order.payment_status === "Paid" ? <FaCheckCircle size={10} /> : null}
              {order.payment_status}
            </span>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${orderStatusStyles[order.order_status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
              <FaBox size={10} />
              {order.order_status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Customer */}
          <div className="bg-[#fdfbfb] rounded-xl p-4 border border-black/5">
            <div className="flex items-center gap-2 mb-3">
              <FaUser size={12} className="text-[#8c6b5d]" />
              <h3 className="text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider">Customer</h3>
            </div>
            <p className="text-sm font-bold text-gray-900">{order.customer_name}</p>
            <p className="text-xs font-mono text-gray-500 mt-0.5">{order.customer_phone}</p>
          </div>

          {/* Shipping */}
          <div className="bg-[#fdfbfb] rounded-xl p-4 border border-black/5">
            <div className="flex items-center gap-2 mb-3">
              <FaTruck size={12} className="text-[#8c6b5d]" />
              <h3 className="text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider">Shipping</h3>
            </div>
            <p className="text-xs font-bold text-gray-900">{order.courier}</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{order.shipping_address}</p>
          </div>

          {/* Payment */}
          <div className="bg-[#fdfbfb] rounded-xl p-4 border border-black/5">
            <div className="flex items-center gap-2 mb-3">
              <FaCreditCard size={12} className="text-[#8c6b5d]" />
              <h3 className="text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider">Payment</h3>
            </div>
            <p className="text-sm font-bold text-gray-900">{order.payment_method}</p>
            <p className="text-xs text-gray-500 mt-0.5">{order.payment_status}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-black/5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-900">Items ({order.items?.length || 0})</h2>
          <span className="text-[10px] font-medium text-gray-400">{totalItems} total unit{totalItems !== 1 ? 's' : ''}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#fdfbfb] border-b border-black/5">
                <th className="px-6 py-3 text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider text-center">Qty</th>
                <th className="px-6 py-3 text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider text-right">Price</th>
                <th className="px-6 py-3 text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {order.items?.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#fdfbfb] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-white border border-gray-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                        <img src={item.image_url || '/coffee_logo.png'} alt={item.name} className="w-full h-full object-contain" />
                      </div>
                      <span className="text-[13px] font-bold text-gray-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center text-sm font-semibold text-gray-700">{item.quantity}</td>
                  <td className="px-6 py-4 text-right text-sm font-medium text-gray-500">Rp {item.price.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-right text-sm font-black text-[#3d261d]">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#fdfbfb] border-t border-black/5">
                <td colSpan={2} className="px-6 py-4" />
                <td className="px-6 py-4 text-right text-xs font-semibold text-gray-500">Subtotal</td>
                <td className="px-6 py-4 text-right text-sm font-bold text-gray-900">Rp {subtotal.toLocaleString('id-ID')}</td>
              </tr>
              <tr className="bg-[#fdfbfb]">
                <td colSpan={2} className="px-6 py-4" />
                <td className="px-6 py-4 text-right text-xs font-semibold text-gray-500">Shipping ({order.courier})</td>
                <td className="px-6 py-4 text-right text-sm font-bold text-gray-900">Included</td>
              </tr>
              <tr className="bg-[#fdfbfb]">
                <td colSpan={2} className="px-6 py-4" />
                <td className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase">Total</td>
                <td className="px-6 py-4 text-right text-base font-black text-[#5a3f31]">Rp {order.total_amount.toLocaleString('id-ID')}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
