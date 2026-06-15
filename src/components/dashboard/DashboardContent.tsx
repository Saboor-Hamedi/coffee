"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useDashboardContext } from "@/components/dashboard/DashboardProvider";
import { supabase } from "@/lib/supabase";
import { FaSearch, FaBoxOpen, FaDollarSign, FaEye } from "react-icons/fa";
import Link from "next/link";
import { Pagination } from "@/components/dashboard/Pagination";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface SupabaseOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  courier: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  items: Array<{ name: string; quantity: number }>;
  created_at: string;
}

export function DashboardContent() {
  const { role, loading: dashLoading } = useDashboardContext();
  const [orders, setOrders] = useState<SupabaseOrder[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);
  const isFetchingRef = useRef(false);
  const revFetchingRef = useRef(false);
  const hasActionableOrders = role !== 'Customer' && orders.some(o => o.payment_status !== 'Paid');
  
  // UI State
  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    orderId: string | null;
  }>({ isOpen: false, orderId: null });

  // Pagination & Filters State
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Date (Newest)");
  
  // Debounced Search State
  const [localSearchQuery, setLocalSearchQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(localSearchQuery);
      setPage(1); // Reset to page 1 on new search
    }, 300);
    return () => clearTimeout(handler);
  }, [localSearchQuery]);

  const fetchOrders = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    const from = (page - 1) * itemsPerPage;
    const to = from + itemsPerPage - 1;

    let query;
    
    // If we have a search query, use the custom database RPC for UUID text searching
    if (searchQuery.trim() !== "") {
      query = supabase.rpc("search_orders", { search_term: searchQuery }, { count: "exact" });
    } else {
      // Otherwise use the standard fast table query
      query = supabase.from("orders").select("*", { count: "exact" });
    }

    // if (statusFilter !== "All") {
    //   query = query.eq("payment_status", statusFilter);
    // }
    if (statusFilter === "All"){
      query = query.neq("payment_status", "Paid");
    }else{
      query = query.eq("payment_status", statusFilter);
    }
    if (sortBy === "Date (Newest)") {
      query = query.order("created_at", { ascending: false });
    } else if (sortBy === "Date (Oldest)") {
      query = query.order("created_at", { ascending: true });
    } else if (sortBy === "Amount (Highest)") {
      query = query.order("total_amount", { ascending: false });
    } else if (sortBy === "Amount (Lowest)") {
      query = query.order("total_amount", { ascending: true });
    }

    const { data, count } = await query.range(from, to);

    if (data && mountedRef.current) {
      setOrders(data as SupabaseOrder[]);
      setTotalOrders(count || 0);
    }
    
    if (mountedRef.current) setLoading(false);
    isFetchingRef.current = false;
  }, [page, statusFilter, sortBy, searchQuery]);

  const fetchRevenue = useCallback(async () => {
    if (revFetchingRef.current) return;
    revFetchingRef.current = true;
    const { data: revData, error: revError } = await supabase.from("orders").select("total_amount").eq("payment_status", "Paid");
    if (revError) {
      console.error("Revenue fetch error:", revError);
    } else if (revData && mountedRef.current) {
      const totalRev = revData.reduce((acc, curr) => acc + Number(curr.total_amount), 0);
      setRevenue(totalRev);
    }
    if (mountedRef.current) revFetchingRef.current = false;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchOrders();
    fetchRevenue();

    const channel = supabase
      .channel('orders_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        if (mountedRef.current) { fetchOrders(); fetchRevenue(); }
      })
      .subscribe();

    return () => {
      mountedRef.current = false;
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  const handleApprovePayment = async (orderId: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ payment_status: 'Paid' })
      .eq('id', orderId);

    if (!error) {
      fetchOrders();
      fetchRevenue();
    } else {
      alert("Failed to update order status.");
    }
  };

  if (loading && role === "Loading...") {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Dashboard...</div>;
  }

  return (
    <>
      <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Header Area */}
            <div>
              <h2 className="text-2xl font-bold text-[#3d261d]">Dashboard Overview</h2>
              <p className="text-[#8c6b5d] text-sm mt-1">Track your orders, revenue, and customer activity.</p>
            </div>

            {/* Enhanced Stats Row */}
            {role !== 'Customer' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
                <div className="bg-white rounded-2xl p-5 lg:p-6 border border-black/5 shadow-sm flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-[#5a3f31]/5 flex items-center justify-center text-[#5a3f31]">
                    <FaBoxOpen size={20} className="lg:text-[24px]" />
                  </div>
                  <div>
                    <p className="text-[10px] lg:text-xs font-bold text-[#8c6b5d] uppercase tracking-wider mb-1">Total Orders</p>
                    <h3 className="text-2xl lg:text-3xl font-black text-[#3d261d] tracking-tight">{totalOrders}</h3>
                  </div>
                </div>
                
                <div className="bg-white rounded-2xl p-5 lg:p-6 border border-black/5 shadow-sm flex items-center gap-5 transition-transform hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                    <FaDollarSign size={20} className="lg:text-[24px]" />
                  </div>
                  <div>
                    <p className="text-[10px] lg:text-xs font-bold text-[#8c6b5d] uppercase tracking-wider mb-1">
                      Paid Revenue
                    </p>
                    <h3 className="text-2xl lg:text-3xl font-black text-[#3d261d] tracking-tight">
                      Rp {revenue.toLocaleString('id-ID')}
                    </h3>
                  </div>
                </div>
              </div>
            )}

            {/* Controls */}
            {role !== 'Customer' && (
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-3 sm:p-4 rounded-2xl border border-black/5 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
                  <div className="flex flex-col w-full sm:w-auto">
                    <span className="text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1 ml-1">Status</span>
                    <select 
                      value={statusFilter} 
                      onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                      className="px-3 py-2 lg:px-4 bg-[#fdfbfb] border border-black/5 rounded-xl text-xs lg:text-sm font-semibold text-[#3d261d] focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all cursor-pointer w-full"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Awaiting Payment">Awaiting Payment</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>

                  <div className="flex flex-col w-full sm:w-auto">
                    <span className="text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1 ml-1">Sort By</span>
                    <select 
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-3 py-2 lg:px-4 bg-[#fdfbfb] border border-black/5 rounded-xl text-xs lg:text-sm font-semibold text-[#3d261d] focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all cursor-pointer w-full"
                    >
                      <option value="Date (Newest)">Newest First</option>
                      <option value="Date (Oldest)">Oldest First</option>
                      <option value="Amount (Highest)">Highest Amount</option>
                      <option value="Amount (Lowest)">Lowest Amount</option>
                    </select>
                  </div>
                </div>

                <div className="relative w-full md:w-72">
                  <input 
                    type="text" 
                    placeholder="Search order ID, name..." 
                    value={localSearchQuery}
                    onChange={(e) => setLocalSearchQuery(e.target.value)}
                    className="pl-9 pr-3 py-2.5 bg-[#fdfbfb] border border-black/5 rounded-xl text-xs lg:text-sm focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] w-full transition-all placeholder:text-gray-400 font-medium text-[#3d261d]"
                  />
                  <FaSearch size={12} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
            )}

            {/* Orders Table Container */}
            <div className="bg-white rounded-md border border-black/5 shadow-sm overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#fdfbfb] border-b border-black/5">
                      <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Order ID</th>
                      <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Customer</th>
                      <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider hidden md:table-cell">Shipping</th>
                      <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider whitespace-nowrap max-w-[120px]">Items</th>
                      <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider text-right sm:text-left">Total</th>
                      <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider text-right">Status</th>
                      {hasActionableOrders && <th className="px-3 py-3 lg:px-4 lg:py-3 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider text-center">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {loading ? (
                      <tr>
                        <td colSpan={hasActionableOrders ? 7 : 6} className="p-12 text-center">
                          <div className="inline-flex items-center gap-3 text-sm font-semibold text-[#8c6b5d]">
                            <div className="w-4 h-4 border-2 border-[#8c6b5d] border-t-transparent rounded-full animate-spin"></div>
                            Loading orders...
                          </div>
                        </td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan={hasActionableOrders ? 7 : 6} className="p-12 text-center text-sm font-medium text-[#8c6b5d]">
                          No orders found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#fdfbfb] transition-colors group">
                          <td className="px-3 py-4 lg:px-4">
                            <Link href={`/dashboard/orders/${order.id}`} className="block group/link">
                              <div className="font-mono text-[11px] lg:text-xs font-bold text-[#3d261d] uppercase group-hover/link:text-[#5a3f31] transition-colors">{order.id.slice(0, 8)}</div>
                              <div className="flex items-center gap-1.5 text-[10px] lg:text-[11px] font-medium text-gray-400 mt-0.5">
                                {new Date(order.created_at).toLocaleDateString()}
                                <FaEye size={11} className="group-hover/link:text-[#5a3f31] transition-colors" />
                              </div>
                            </Link>
                          </td>
                          <td className="px-3 py-4 lg:px-4">
                            <div className="text-[12px] lg:text-[13px] font-bold text-[#3d261d]">{order.customer_name}</div>
                            <div className="text-[10px] lg:text-[11px] font-medium text-gray-500 mt-0.5 font-mono">{order.customer_phone}</div>
                          </td>
                          <td className="px-3 py-4 lg:px-4 max-w-[180px] lg:max-w-[200px] hidden md:table-cell">
                            <div className="text-[11px] lg:text-[12px] font-medium text-[#5a3f31] truncate" title={order.shipping_address}>
                              {order.shipping_address}
                            </div>
                            <div className="inline-block mt-1 px-1.5 py-0.5 bg-gray-100 rounded text-[9px] font-bold text-gray-600 uppercase tracking-wider">
                              {order.payment_method === 'COD' ? `${order.courier} (COD)` : order.courier}
                            </div>
                          </td>
                          <td className="px-3 py-4 lg:px-4 max-w-[120px]">
                            <div className="flex flex-col gap-1">
                              <span className="inline-flex self-start px-1.5 py-0.5 bg-[#5a3f31]/10 text-[#5a3f31] rounded text-[9px] font-bold">{order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0} unit{(order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0) !== 1 ? 's' : ''}</span>
                              <div className="text-[11px] lg:text-[12px] font-medium text-[#5a3f31] truncate leading-relaxed" title={order.items?.map(i => `${i.quantity}x ${i.name}`).join(", ")}>
                                {order.items?.map(i => `${i.quantity}x ${i.name}`).join(", ")}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-4 lg:px-4 text-[12px] lg:text-[13px] font-black text-[#3d261d] tracking-tight text-right sm:text-left">
                            Rp {order.total_amount.toLocaleString('id-ID')}
                          </td>
                          <td className="px-3 py-4 lg:px-4 text-right">
                            <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-wider border ${
                              order.payment_status === "Awaiting Payment" ? "bg-orange-50 text-orange-600 border-orange-200" :
                              order.payment_status === "Paid" ? "bg-green-50 text-green-600 border-green-200" : 
                              order.payment_status === "Pending (COD)" ? "bg-blue-50 text-blue-600 border-blue-200" :
                              "bg-gray-50 text-gray-600 border-gray-200"
                            }`}>
                              {order.payment_status === "Awaiting Payment" ? "Pending" : 
                               order.payment_status === "Pending (COD)" ? "Pending" : 
                               order.payment_status}
                            </span>
                          </td>
                          {hasActionableOrders && (
                            <td className="px-3 py-4 lg:px-4 text-center">
                              {order.payment_status !== 'Paid' && (
                                <button 
                                  onClick={() => setConfirmModalState({ isOpen: true, orderId: order.id })}
                                  className="inline-flex items-center justify-center bg-green-50 text-green-600 hover:bg-green-100 px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-wider transition-colors border border-green-200"
                                >
                                  Approve
                                </button>
                              )}
                            </td>
                          )}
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
      <ConfirmModal 
        isOpen={confirmModalState.isOpen}
        title="Approve Order"
        message="Are you sure you want to mark this order as Paid? This action cannot be undone."
        confirmText="Yes, Approve"
        cancelText="Cancel"
        onConfirm={() => {
          if (confirmModalState.orderId) {
            handleApprovePayment(confirmModalState.orderId);
          }
        }}
        onCancel={() => setConfirmModalState({ isOpen: false, orderId: null })}
      />
    </>
  );
}
