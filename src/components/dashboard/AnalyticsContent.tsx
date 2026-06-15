"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export function AnalyticsContent() {
  const [role, setRole] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Data states
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [productData, setProductData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pendingRevenue, setPendingRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [averageOrderValue, setAverageOrderValue] = useState(0);

  useEffect(() => {
    async function fetchRole() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', session.user.id).single();
      if (profile) {
        setRole(profile.role.charAt(0).toUpperCase() + profile.role.slice(1));
      }
    }
    fetchRole();
  }, []);

  useEffect(() => {
    async function fetchData() {
      const { data: orders } = await supabase.from("orders").select("total_amount, payment_status, created_at, items");
      if (!orders) return;

      // Overall Stats
      setTotalOrders(orders.length);

      const paidOrders = orders.filter(o => o.payment_status === "Paid");
      const pendingOrders = orders.filter(o => o.payment_status !== "Paid" && o.payment_status !== "Failed");
      
      const totalRev = paidOrders.reduce((sum, o) => sum + o.total_amount, 0);
      const pendingRev = pendingOrders.reduce((sum, o) => sum + o.total_amount, 0);
      
      setTotalRevenue(totalRev);
      setPendingRevenue(pendingRev);
      setAverageOrderValue(paidOrders.length > 0 ? totalRev / paidOrders.length : 0);

      // Process Revenue Over Time
      const revMap: Record<string, number> = {};
      paidOrders.forEach(o => {
        const date = new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        revMap[date] = (revMap[date] || 0) + o.total_amount;
      });
      
      // Sort chronologically and take the last 7 days
      const revChartData = Object.entries(revMap)
        .map(([dateStr, amount]) => ({ dateStr, amount, rawDate: new Date(dateStr) }))
        .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
        .map(item => ({ date: item.dateStr, amount: item.amount }))
        .slice(-7);
        
      setRevenueData(revChartData);

      // Process Top Products
      const prodMap: Record<string, number> = {};
      orders.forEach(o => {
        if (Array.isArray(o.items)) {
          o.items.forEach((item: any) => {
            prodMap[item.name] = (prodMap[item.name] || 0) + item.quantity;
          });
        }
      });
      const topProducts = Object.entries(prodMap)
        .map(([name, quantity]) => ({ name, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
      setProductData(topProducts);

      // Process Order Statuses
      const statusMap: Record<string, number> = {};
      orders.forEach(o => {
        statusMap[o.payment_status] = (statusMap[o.payment_status] || 0) + 1;
      });
      const statuses = Object.entries(statusMap).map(([name, value]) => ({ name, value }));
      setStatusData(statuses);

      setLoading(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const COLORS = ['#5a3f31', '#8c6b5d', '#d4a373', '#e9edc9', '#fefae0'];

  if (loading && role === "Loading...") {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Analytics...</div>;
  }

  // If customer somehow accesses this
  if (role === 'Customer') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdfbfb]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#3d261d]">Access Denied</h1>
          <p className="text-[#8c6b5d] mt-2">You do not have permission to view analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfbfb] flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-64" : "ml-0"}`}>
        <AdminNavbar role={role} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Header */}
            <div>
              <h2 className="text-2xl font-bold text-[#3d261d]">Analytics</h2>
              <p className="text-[#8c6b5d] text-sm mt-1">Deep insights into your store's performance.</p>
            </div>

            {/* Highlight Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-black/5 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                <p className="text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1">Total Paid Revenue</p>
                <h3 className="text-2xl font-black text-[#3d261d] tracking-tight">
                  Rp {totalRevenue.toLocaleString('id-ID')}
                </h3>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-black/5 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                <p className="text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1">Pending Revenue</p>
                <h3 className="text-2xl font-black text-amber-600 tracking-tight">
                  Rp {pendingRevenue.toLocaleString('id-ID')}
                </h3>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-black/5 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                <p className="text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1">Total Orders</p>
                <h3 className="text-2xl font-black text-[#3d261d] tracking-tight">
                  {totalOrders}
                </h3>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-black/5 shadow-sm transition-transform hover:-translate-y-1 duration-300">
                <p className="text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1">Avg Order Value</p>
                <h3 className="text-2xl font-black text-[#3d261d] tracking-tight">
                  Rp {Math.round(averageOrderValue).toLocaleString('id-ID')}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm">
                <h3 className="text-lg font-bold text-[#3d261d] mb-4">Revenue Over Time</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#8c6b5d', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#8c6b5d', fontSize: 12}} dx={-10} tickFormatter={(value) => `Rp ${value / 1000}k`} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number) => [`Rp ${value.toLocaleString('id-ID')}`, 'Revenue']}
                      />
                      <Line type="monotone" dataKey="amount" stroke="#5a3f31" strokeWidth={3} dot={{r: 4, fill: '#5a3f31'}} activeDot={{r: 6}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Order Status Pie Chart */}
              <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm">
                <h3 className="text-lg font-bold text-[#3d261d] mb-4">Order Status Breakdown</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-4 mt-4">
                    {statusData.map((entry, index) => (
                      <div key={entry.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-xs font-medium text-gray-600">{entry.name} ({entry.value})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Products Bar Chart */}
              <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm lg:col-span-2">
                <h3 className="text-lg font-bold text-[#3d261d] mb-4">Top Selling Products</h3>
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={productData} layout="vertical" margin={{ left: 120, right: 30, top: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#8c6b5d', fontSize: 12}} />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#8c6b5d', fontSize: 12, fontWeight: 500}} width={110} />
                      <Tooltip 
                        cursor={{fill: '#5a3f31', opacity: 0.05}}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number) => [value, 'Items Sold']}
                      />
                      <Bar dataKey="quantity" fill="#5a3f31" radius={[0, 4, 4, 0]} barSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
