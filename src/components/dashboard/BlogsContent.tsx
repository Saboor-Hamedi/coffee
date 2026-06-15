"use client";

import { useEffect, useState, useCallback, memo } from "react";
import { useDashboardContext } from "@/components/dashboard/DashboardProvider";
import { supabase } from "@/lib/supabase";
import { FaPlus, FaEdit, FaTrash, FaImage, FaNewspaper } from "react-icons/fa";
import { z } from "zod";
import { useSearchParams, useRouter } from "next/navigation";

interface Blog {
  id: string;
  excerpt: string;
  content: string;
  image_url: string;
  created_at: string;
}

const blogSchema = z.object({
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters").max(150, "Excerpt cannot exceed 150 characters"),
  content: z.string().min(50, "Blog content must be at least 50 characters"),
  image_url: z.string().optional(),
});

type BlogFormData = z.infer<typeof blogSchema>;

export const BlogsContent = memo(function BlogsContent() {
  const { role } = useDashboardContext();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<BlogFormData>({
    excerpt: "",
    content: "",
    image_url: "",
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof BlogFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("blogs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setBlogs(data as Blog[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  // Auto-open edit modal if URL has ?edit=id
  useEffect(() => {
    const editId = searchParams.get("edit");
    if (editId && blogs.length > 0) {
      const blogToEdit = blogs.find(b => b.id === editId);
      if (blogToEdit && !isModalOpen) {
        openEditModal(blogToEdit);
        // Clean up URL so it doesn't reopen if they close it
        router.replace("/dashboard/blog");
      }
    }
  }, [searchParams, blogs, router]);

  const openAddModal = () => {
    setEditingBlog(null);
    setFormData({
      excerpt: "",
      content: "",
      image_url: "",
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (blog: Blog) => {
    setEditingBlog(blog);
    setFormData({
      excerpt: blog.excerpt,
      content: blog.content,
      image_url: blog.image_url,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    
    await supabase.from("blogs").delete().eq("id", id);
    fetchBlogs();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationResult = blogSchema.safeParse(formData);
    if (!validationResult.success) {
      const formattedErrors: Partial<Record<keyof BlogFormData, string>> = {};
      validationResult.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof BlogFormData;
        if (key) {
          formattedErrors[key] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const { data: { session } } = await supabase.auth.getSession();
    const currentUserId = session?.user?.id;

    if (editingBlog) {
      await supabase.from("blogs").update({
        ...formData,
        ...(currentUserId ? { author_id: currentUserId } : {})
      }).eq("id", editingBlog.id);
    } else {
      if (currentUserId) {
        await supabase.from("blogs").insert([{ ...formData, author_id: currentUserId }]);
      }
    }

    setIsSubmitting(false);
    setIsModalOpen(false);
    fetchBlogs();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#3d261d]">Blog</h2>
          <p className="text-[#8c6b5d] text-sm mt-1">Manage your coffee events, news, and articles.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#5a3f31] hover:bg-[#3d261d] text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm shadow-[#5a3f31]/20"
        >
          <FaPlus size={12} />
          Create Post
        </button>
      </div>

      {/* Blogs Table Container */}
      <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#fdfbfb] border-b border-black/5">
                <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider w-16">Cover</th>
                <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Post Details</th>
                <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider hidden sm:table-cell">Date</th>
                <th className="px-5 py-3 lg:px-6 lg:py-4 text-[10px] lg:text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {loading && blogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center">
                    <div className="inline-flex items-center gap-3 text-sm font-semibold text-[#8c6b5d]">
                      <div className="w-4 h-4 border-2 border-[#8c6b5d] border-t-transparent rounded-full animate-spin"></div>
                      Loading blogs...
                    </div>
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-sm font-medium text-[#8c6b5d]">
                    No blog posts found. Click "Create Post" to write one.
                  </td>
                </tr>
              ) : (
                blogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-[#fdfbfb] transition-colors group">
                    <td className="px-5 py-4 lg:px-6">
                      <div className="w-16 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                        {blog.image_url ? (
                          <img src={blog.image_url} alt="Cover" className="w-full h-full object-contain bg-gray-50/50" />
                        ) : (
                          <FaNewspaper className="text-gray-300" size={20} />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 lg:px-6">
                      <div className="text-[13px] lg:text-sm font-bold text-[#3d261d] line-clamp-1">{blog.excerpt}</div>
                      <div className="text-[11px] font-medium text-gray-500 mt-0.5 line-clamp-1">
                        {blog.content ? blog.content.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[#_*~`>-]/g, '').replace(/\n/g, ' ').trim() : ""}
                      </div>
                    </td>
                    <td className="px-5 py-4 lg:px-6 hidden sm:table-cell text-gray-500 font-medium text-xs">
                      {new Date(blog.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 lg:px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => openEditModal(blog)}
                          className="p-2 text-gray-400 hover:text-[#5a3f31] hover:bg-[#5a3f31]/5 rounded-lg transition-colors"
                        >
                          <FaEdit size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(blog.id)}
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

      {/* Blog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-2 sm:p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 flex items-center justify-between bg-[#fdfbfb] shrink-0">
              <h3 className="text-lg font-bold text-[#3d261d]">
                {editingBlog ? "Edit Blog Post" : "Create New Post"}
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
                    <div className="flex justify-between items-end mb-1.5">
                      <label htmlFor="excerpt" className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider">Short Excerpt (Intro)</label>
                      <span className={`text-[10px] font-bold ${formData.excerpt.length >= 150 ? "text-red-500" : "text-gray-400"}`}>
                        {formData.excerpt.length} / 150
                      </span>
                    </div>
                    <textarea 
                      id="excerpt"
                      maxLength={150}
                      value={formData.excerpt}
                      onChange={(e) => {
                        setFormData({ ...formData, excerpt: e.target.value });
                        if (errors.excerpt) setErrors({...errors, excerpt: undefined});
                      }}
                      className={`w-full px-3 py-2 bg-gray-50 border ${errors.excerpt ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all resize-none h-20`}
                      placeholder="A short hook to grab readers' attention..."
                    />
                    {errors.excerpt && <p className="text-red-500 text-xs mt-1">{errors.excerpt}</p>}
                  </div>

                  <div>
                    <label htmlFor="content" className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5">Full Post Content</label>
                    <textarea 
                      id="content"
                      value={formData.content}
                      onChange={(e) => {
                        setFormData({ ...formData, content: e.target.value });
                        if (errors.content) setErrors({...errors, content: undefined});
                      }}
                      className={`w-full px-3 py-2 bg-gray-50 border ${errors.content ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all resize-y min-h-[250px]`}
                      placeholder="Write your amazing coffee article here..."
                    />
                    {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content}</p>}
                  </div>
                </div>

                {/* Right Column: Image */}
                <div className="flex flex-col h-full lg:border-l lg:border-gray-100 lg:pl-8 mt-2 lg:mt-0">
                  <label className="block text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <FaImage /> Cover Image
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
                    placeholder="Paste Image URL"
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
                        const { data, error } = await supabase.storage.from('blogs').upload(fileName, file);
                        
                        if (data) {
                          const { data: { publicUrl } } = supabase.storage.from('blogs').getPublicUrl(fileName);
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
                  <div className="mt-4 flex-1 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center bg-gray-50/50 p-1 relative overflow-hidden min-h-[200px] max-h-[250px]">
                    {formData.image_url ? (
                      <img 
                        src={formData.image_url} 
                        alt="Live Preview" 
                        className="w-full h-full object-contain bg-gray-50/50 rounded-xl"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%23cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>';
                        }}
                      />
                    ) : (
                      <div className="text-center text-gray-400 p-4">
                        <FaImage size={32} className="mx-auto mb-2 opacity-50" />
                        <p className="text-xs font-medium">No Cover Image Uploaded</p>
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
                  disabled={isSubmitting || !!errors.excerpt || !!errors.content}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-xs sm:text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : "Save Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});
