"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FaSearch } from "react-icons/fa";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";
import { Pagination } from "@/components/dashboard/Pagination";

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
  const [totalOrders, setTotalOrders] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [role, setRole] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Pagination & Filters State
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Date (Newest)");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchOrders = useCallback(async () => {
    const from = (page - 1) * itemsPerPage;
    const to = from + itemsPerPage - 1;

    let query = supabase.from("orders").select("*", { count: "exact" });

    // Filters
    if (statusFilter !== "All") {
      query = query.eq("payment_status", statusFilter);
    }
    
    // Search
    if (searchQuery) {
      query = query.or(`customer_name.ilike.%${searchQuery}%,id.ilike.%${searchQuery}%`);
    }

    // Sorting
    if (sortBy === "Date (Newest)") {
      query = query.order("created_at", { ascending: false });
    } else if (sortBy === "Date (Oldest)") {
      query = query.order("created_at", { ascending: true });
    } else if (sortBy === "Amount (Highest)") {
      query = query.order("total_amount", { ascending: false });
    } else if (sortBy === "Amount (Lowest)") {
      query = query.order("total_amount", { ascending: true });
    }

    const { data, count, error } = await query.range(from, to);

    if (data) {
      setOrders(data as SupabaseOrder[]);
      setTotalOrders(count || 0);
    }
    
    // Fetch total revenue independently (overall)
    const { data: revData } = await supabase.from("orders").select("total_amount").eq("payment_status", "Paid");
    if (revData) {
      const totalRev = revData.reduce((acc, curr) => acc + curr.total_amount, 0);
      setRevenue(totalRev);
    }
    
    setLoading(false);
  }, [page, statusFilter, sortBy, searchQuery]);

  useEffect(() => {
    async function checkAuth() {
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
    }
    
    checkAuth();
  }, [router]);

  useEffect(() => {
    fetchOrders();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('orders_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders(); // Refetch to keep pagination accurate
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  if (loading && role === "Loading...") {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar />
      
      <div className="flex-1 md:ml-64 flex flex-col h-screen overflow-hidden">
        <AdminNavbar role={role} />
        
        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          <div className="max-w-6xl mx-auto">
            
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-white rounded-md p-5 border border-gray-100 flex flex-col justify-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Total Orders</p>
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{totalOrders}</h3>
              </div>
              
              <div className="bg-white rounded-md p-5 border border-gray-100 flex flex-col justify-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">Paid Revenue</p>
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
                  RS. {revenue.toLocaleString()}
                </h3>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <select 
                  value={statusFilter} 
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#5a3f31]"
                >
                  <option value="All">All Statuses</option>
                  <option value="Awaiting Payment">Awaiting Payment</option>
                  <option value="Paid">Paid</option>
                </select>

                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#5a3f31]"
                >
                  <option value="Date (Newest)">Newest First</option>
                  <option value="Date (Oldest)">Oldest First</option>
                  <option value="Amount (Highest)">Highest Amount</option>
                  <option value="Amount (Lowest)">Lowest Amount</option>
                </select>
              </div>

              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search order ID or name..." 
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-[#5a3f31] focus:border-[#5a3f31] w-full sm:w-64 transition-all placeholder:text-gray-400 font-semibold text-gray-700"
                />
                <FaSearch size={10} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            {/* Orders Table Container */}
            <div className="bg-white rounded-md border border-gray-100 overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="text-[10px] text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      <th className="px-5 py-3 font-semibold">Order ID</th>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Shipping</th>
                      <th className="px-5 py-3 font-semibold whitespace-nowrap">Items</th>
                      <th className="px-5 py-3 font-semibold whitespace-nowrap">Total</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-xs font-semibold text-gray-400">Loading orders...</td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-xs font-semibold text-gray-400">
                          No orders found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                          <td className="px-5 py-4">
                            <div className="font-mono text-[11px] font-bold text-gray-900 uppercase">{order.id.slice(0, 8)}</div>
                            <div className="text-[10px] text-gray-400 mt-1">{new Date(order.created_at).toLocaleDateString()}</div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-xs font-semibold text-gray-800">{order.customer_name}</div>
                            <div className="text-[10px] text-gray-400 mt-1 font-mono">{order.customer_phone}</div>
                          </td>
                          <td className="px-5 py-4 max-w-[180px]">
                            <div className="text-[11px] text-gray-500 truncate" title={order.shipping_address}>
                              {order.shipping_address}
                            </div>
                            <div className="text-[10px] font-semibold text-gray-400 mt-1 uppercase tracking-wider">
                              {order.courier}
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-[11px] text-gray-500 max-w-[160px] truncate leading-relaxed" title={order.items?.map(i => `${i.quantity}x ${i.name}`).join(", ")}>
                              {order.items?.map(i => `${i.quantity}x ${i.name}`).join(", ")}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs font-bold text-gray-900 tracking-tight">
                            RS. {order.total_amount.toLocaleString()}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                              order.payment_status === "Awaiting Payment" ? "bg-orange-50 text-orange-600 border-orange-100/50" :
                              order.payment_status === "Paid" ? "bg-green-50 text-green-600 border-green-100/50" : "bg-gray-50 text-gray-600 border-gray-200/50"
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
              
              <Pagination 
                currentPage={page} 
                totalItems={totalOrders} 
                itemsPerPage={itemsPerPage} 
                onPageChange={setPage} 
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
