"use client";

import { useEffect, useState, useCallback, memo } from "react";
import { supabase } from "@/lib/supabase";
import { FaPlus, FaEdit, FaTrash, FaCoffee, FaImage } from "react-icons/fa";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";
import { z } from "zod";

interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  image_url: string;
  aos_delay: string;
  is_available: boolean;
  shipping_methods: string[];
}

const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(50, "Name is too long"),
  description: z.string().min(10, "Description must be at least 10 characters").max(200, "Description cannot exceed 200 characters"),
  price: z.string().min(2, "Price is required"),
  image_url: z.string().optional(),
  aos_delay: z.string(),
  is_available: z.boolean(),
  shipping_methods: z.array(z.string()).min(1, "Select at least one shipping method"),
});

type ProductFormData = z.infer<typeof productSchema>;

export const ProductsContent = memo(function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [role, setRole] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    price: "",
    image_url: "",
    aos_delay: "100",
    is_available: true,
    shipping_methods: ["JNE", "Lion Parcel", "COD"]
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});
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
    
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [fetchProducts]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "", 
      image_url: "", 
      aos_delay: "100",
      is_available: true,
      shipping_methods: ["JNE", "Lion Parcel", "COD"]
    });
    setErrors({});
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
      is_available: product.is_available,
      shipping_methods: product.shipping_methods || ["JNE", "Lion Parcel", "COD"]
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    await supabase.from("products").delete().eq("id", id);
    fetchProducts();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationResult = productSchema.safeParse(formData);
    if (!validationResult.success) {
      const formattedErrors: Partial<Record<keyof ProductFormData, string>> = {};
      validationResult.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof ProductFormData;
        if (key) {
          formattedErrors[key] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return;
    }

    setErrors({});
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
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-2 sm:p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 flex items-center justify-between bg-[#fdfbfb] shrink-0">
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
            
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                
                {/* Left/Main Column: Text Details */}
                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Product Name</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({...formData, name: e.target.value});
                        if (errors.name) setErrors({...errors, name: undefined});
                      }}
                      className={`w-full px-3 py-2 bg-gray-50 border ${errors.name ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all`}
                      placeholder="e.g. Caramel Macchiato"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <div className="flex justify-between items-end mb-1.5">
                      <label htmlFor="desc" className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Description</label>
                      <span className={`text-[10px] font-bold ${(formData.description || "").length >= 200 ? "text-red-500" : "text-gray-400"}`}>
                        {formData.description ? formData.description.length : 0} / 200 characters
                      </span>
                    </div>
                    <textarea 
                      id="desc"
                      maxLength={200}
                      value={formData.description}
                      onChange={(e) => {
                        setFormData({ ...formData, description: e.target.value });
                        if (errors.description) setErrors({...errors, description: undefined});
                      }}
                      className={`w-full px-3 py-2 bg-gray-50 border ${errors.description ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all resize-none h-24`}
                      placeholder="Describe the coffee..."
                    />
                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Price</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] font-bold text-gray-400 select-none">
                          Rp
                        </span>
                        <input 
                          type="text" 
                          value={(formData.price || "").replace(/^Rp\s*/i, '')}
                          onChange={(e) => {
                            setFormData({...formData, price: `Rp ${e.target.value}`});
                            if (errors.price) setErrors({...errors, price: undefined});
                          }}
                          className={`w-full pl-9 pr-3 py-2 bg-gray-50 border ${errors.price ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all`}
                          placeholder="55.000"
                        />
                      </div>
                      {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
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

                  <div className="pt-2">
                    <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-2">Allowed Delivery Options</label>
                    <div className="flex flex-wrap gap-3">
                      {['JNE', 'Lion Parcel', 'COD'].map(method => (
                        <label key={method} className="flex items-center gap-2 cursor-pointer bg-gray-50 px-3 py-2 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors">
                          <input 
                            type="checkbox" 
                            className="text-[#5a3f31] focus:ring-[#5a3f31] rounded"
                            checked={formData.shipping_methods.includes(method)}
                            onChange={(e) => {
                              const newMethods = e.target.checked 
                                ? [...formData.shipping_methods, method]
                                : formData.shipping_methods.filter(m => m !== method);
                              setFormData({ ...formData, shipping_methods: newMethods });
                              if (errors.shipping_methods && newMethods.length > 0) {
                                setErrors({ ...errors, shipping_methods: undefined });
                              }
                            }}
                          />
                          <span className="text-[13px] font-medium text-gray-700">{method}</span>
                        </label>
                      ))}
                    </div>
                    {errors.shipping_methods && <p className="text-red-500 text-xs mt-1">{errors.shipping_methods}</p>}
                  </div>
                </div>

                {/* Right Column: Image */}
                <div className="flex flex-col h-full lg:border-l lg:border-gray-100 lg:pl-8 mt-2 lg:mt-0">
                  <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <FaImage /> Image Options
                  </label>
                  
                  {/* URL Input */}
                  <input 
                    type="text" 
                    value={formData.image_url}
                    onChange={(e) => {
                      setFormData({...formData, image_url: e.target.value});
                      if (errors.image_url) setErrors({...errors, image_url: undefined});
                    }}
                    className={`w-full px-3 py-2 bg-gray-50 border ${errors.image_url ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all text-[#3d261d] mb-3`}
                    placeholder="Paste Image URL or path (e.g. /coffee2.png)"
                  />
                  {errors.image_url && <p className="text-red-500 text-xs mt-1 mb-3">{errors.image_url}</p>}

                  {/* Custom File Upload Button */}
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        
                        // Show temporary local preview instantly
                        const tempUrl = URL.createObjectURL(file);
                        setFormData({...formData, image_url: tempUrl});
                        if (errors.image_url) setErrors({...errors, image_url: undefined});
                        
                        // Upload to Supabase Storage
                        const fileExt = file.name.split('.').pop();
                        const fileName = `${Math.random()}.${fileExt}`;
                        const { data, error } = await supabase.storage.from('products').upload(fileName, file);
                        
                        if (data) {
                          const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(fileName);
                          setFormData({...formData, image_url: publicUrl});
                        } else if (error) {
                          alert("Failed to upload image. Did you create the Supabase storage bucket?");
                          console.error(error);
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium flex items-center justify-center gap-2 group-hover:bg-[#5a3f31] group-hover:text-white transition-colors text-[#5a3f31]">
                      Upload File
                    </div>
                  </div>
                  
                  {/* Live Image Preview Container */}
                  <div className="mt-4 flex-1 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center bg-gray-50/50 p-4 relative overflow-hidden min-h-[160px] max-h-[250px]">
                    {formData.image_url ? (
                      <img 
                        src={formData.image_url} 
                        alt="Live Preview" 
                        className="absolute inset-0 w-full h-full object-contain p-2"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%23cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>';
                        }}
                      />
                    ) : (
                      <div className="text-center text-gray-400">
                        <FaImage size={32} className="mx-auto mb-2 opacity-50" />
                        <p className="text-xs font-medium">No Image Uploaded</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="pt-4 sm:pt-6 mt-4 sm:mt-6 border-t border-gray-100 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 mt-auto">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-xs sm:text-sm transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting || (formData.description || "").length > 200}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-xs sm:text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});
