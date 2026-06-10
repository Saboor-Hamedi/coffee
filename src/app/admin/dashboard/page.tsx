"use client";

import { useEffect, useState } from "react";
import { SiCoffeescript } from "react-icons/si";
import { FaUserCircle, FaBox, FaSearch } from "react-icons/fa";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

interface SupabaseOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  courier: string;
  total_amount: number;
  payment_status: string;
  items: Array<{ name: string; quantity: number }>;
  created_at: string;
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [role, setRole] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      // 1. Get role & authenticate
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', session.user.id).single();
      
      if (!profile || (profile.role !== 'admin' && profile.role !== 'manager')) {
        router.push("/");
        return;
      }

      setRole(profile.role.charAt(0).toUpperCase() + profile.role.slice(1));

      // 2. Fetch initial orders
      const { data: ordersData, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (ordersData) {
        setOrders(ordersData as SupabaseOrder[]);
      }
      setLoading(false);
    }
    
    fetchData();

    // 3. Subscribe to real-time changes
    const channel = supabase
      .channel('orders_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setOrders(prev => [payload.new as SupabaseOrder, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setOrders(prev => prev.map(o => o.id === payload.new.id ? payload.new as SupabaseOrder : o));
        } else if (payload.eventType === 'DELETE') {
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar / Header */}
      <div className="bg-[#684120] text-white py-4 px-6 shadow-md flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <SiCoffeescript size={28} />
          <span className="text-xl font-bold tracking-wider">ADMIN PORTAL</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm font-medium hover:text-orange-200 transition-colors">
            View Live Site
          </Link>
          <div className="flex items-center gap-2">
            <FaUserCircle size={24} />
            <span className="font-semibold text-sm">{role}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-100 text-[#684120] flex items-center justify-center">
              <FaBox size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Orders</p>
              <h3 className="text-2xl font-bold text-gray-900">{orders.length}</h3>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
              <span className="font-bold text-xl">RS</span>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900">
                {orders.reduce((acc, order) => acc + order.total_amount, 0).toLocaleString()}
              </h3>
            </div>
          </div>
        </div>

        {/* Orders Table Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search orders..." 
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#684120] w-full sm:w-64"
              />
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-500 text-sm">
                  <th className="p-4 font-semibold border-b border-gray-100">Order ID & Date</th>
                  <th className="p-4 font-semibold border-b border-gray-100">Customer</th>
                  <th className="p-4 font-semibold border-b border-gray-100">Shipping (Courier)</th>
                  <th className="p-4 font-semibold border-b border-gray-100">Items</th>
                  <th className="p-4 font-semibold border-b border-gray-100">Total Amount</th>
                  <th className="p-4 font-semibold border-b border-gray-100">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No orders found in the database. Go to the live site and place a test order!
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="font-mono font-medium text-gray-900">{order.id.slice(0, 8)}</div>
                        <div className="text-xs text-gray-500 mt-1">{new Date(order.created_at).toLocaleDateString()}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-gray-900">{order.customer_name}</div>
                        <div className="text-xs text-gray-500 mt-1">{order.customer_phone}</div>
                      </td>
                      <td className="p-4 max-w-[200px]">
                        <div className="text-gray-900 line-clamp-2" title={order.shipping_address}>
                          {order.shipping_address}
                        </div>
                        <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-bold mt-1">
                          {order.courier}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-xs text-gray-600 max-w-[150px] line-clamp-2" title={order.items?.map(i => `${i.quantity}x ${i.name}`).join(", ")}>
                          {order.items?.map(i => `${i.quantity}x ${i.name}`).join(", ")}
                        </div>
                      </td>
                      <td className="p-4 font-bold text-gray-900">
                        RS. {order.total_amount.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          order.payment_status === "Awaiting Payment" ? "bg-amber-100 text-amber-800" :
                          order.payment_status === "Paid" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                        }`}>
                          {order.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
