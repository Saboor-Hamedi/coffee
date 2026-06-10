"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { FaPlus, FaEdit, FaTrash, FaCoffee, FaImage } from "react-icons/fa";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  image_url: string;
  aos_delay: string;
  is_available: boolean;
}

export function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [role, setRole] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image_url: "",
    aos_delay: "100",
    is_available: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setProducts(data as Product[]);
    }
    setLoading(false);
  }, []);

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
    fetchProducts();
    
    if (window.innerWidth >= 1024) {
      setIsSidebarOpen(true);
    }
  }, [fetchProducts]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "Rp 0",
      image_url: "/coffee2.png", // Default fallback image
      aos_delay: "100",
      is_available: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      image_url: product.image_url || "",
      aos_delay: product.aos_delay || "100",
      is_available: product.is_available
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    await supabase.from("products").delete().eq("id", id);
    fetchProducts();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (editingProduct) {
      await supabase.from("products").update(formData).eq("id", editingProduct.id);
    } else {
      await supabase.from("products").insert([formData]);
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
    fetchProducts();
  };

  if (loading && role === "Loading...") {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Products...</div>;
  }

  return (
    <div className="min-h-screen bg-[#fdfbfb] flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-64" : "ml-0"}`}>
        <AdminNavbar role={role} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#3d261d]">Menu Products</h2>
                <p className="text-[#8c6b5d] text-sm mt-1">Manage the coffees displayed on your storefront.</p>
              </div>
              <button 
                onClick={openAddModal}
                className="flex items-center justify-center gap-2 bg-[#5a3f31] hover:bg-[#3d261d] text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm shadow-[#5a3f31]/20"
              >
                <FaPlus size={12} />
                Add Product
              </button>
            </div>

            {/* Products Table Container */}
            <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#fdfbfb] border-b border-black/5">
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider w-16">Image</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Product Info</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Price</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider text-center">Status</th>
                      <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {loading && products.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center">
                          <div className="inline-flex items-center gap-3 text-sm font-semibold text-[#8c6b5d]">
                            <div className="w-4 h-4 border-2 border-[#8c6b5d] border-t-transparent rounded-full animate-spin"></div>
                            Loading products...
                          </div>
                        </td>
                      </tr>
                    ) : products.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-12 text-center text-sm font-medium text-[#8c6b5d]">
                          No products found. Click "Add Product" to create one.
                        </td>
                      </tr>
                    ) : (
                      products.map((product) => (
                        <tr key={product.id} className="hover:bg-[#fdfbfb] transition-colors group">
                          <td className="px-5 py-4 lg:px-6">
                            <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                              {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="w-8 h-8 object-contain" />
                              ) : (
                                <FaCoffee className="text-gray-300" size={20} />
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 lg:px-6">
                            <div className="text-[13px] lg:text-sm font-bold text-[#3d261d]">{product.name}</div>
                            <div className="text-[11px] font-medium text-gray-500 mt-0.5 max-w-[250px] truncate" title={product.description}>
                              {product.description || "No description"}
                            </div>
                          </td>
                          <td className="px-5 py-4 lg:px-6">
                            <div className="text-[12px] lg:text-[13px] font-black text-[#5a3f31] tracking-tight">
                              {product.price}
                            </div>
                          </td>
                          <td className="px-5 py-4 lg:px-6 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest ${
                              product.is_available ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                            }`}>
                              {product.is_available ? "Active" : "Hidden"}
                            </span>
                          </td>
                          <td className="px-5 py-4 lg:px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => openEditModal(product)}
                                className="p-2 text-gray-400 hover:text-[#5a3f31] hover:bg-[#5a3f31]/5 rounded-lg transition-colors"
                              >
                                <FaEdit size={14} />
                              </button>
                              <button 
                                onClick={() => handleDelete(product.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <FaTrash size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-[#fdfbfb]">
              <h3 className="text-lg font-bold text-[#3d261d]">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-900 transition-colors"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Product Name</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                  placeholder="e.g. Caramel Macchiato"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Description</label>
                <textarea 
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all resize-none h-20"
                  placeholder="Describe the coffee..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Price</label>
                  <input 
                    required
                    type="text" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                    placeholder="Rp 55.000"
                  />
                </div>
                
                <div>
                  <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Status</label>
                  <select 
                    value={formData.is_available ? "true" : "false"}
                    onChange={(e) => setFormData({...formData, is_available: e.target.value === "true"})}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                  >
                    <option value="true">Available</option>
                    <option value="false">Hidden</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <FaImage /> Image Path or URL
                </label>
                <input 
                  type="text" 
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all text-gray-500"
                  placeholder="/coffee2.png or https://..."
                />
                <p className="text-[10px] text-gray-400 mt-1">Use a local path like `/coffee2.png` or an external URL.</p>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
