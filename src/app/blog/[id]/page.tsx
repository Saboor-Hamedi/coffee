"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar/Navbar";
import { Footer } from "@/components/Footer/Footer";
import { FaCalendarAlt, FaArrowLeft } from "react-icons/fa";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Blog {
  id: string;
  content: string;
  image_url: string;
  created_at: string;
}

export default function BlogPostPage() {
  const { id } = useParams();
  const router = useRouter();
  const [post, setPost] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("customer");

  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();
        if (profile) setRole(profile.role);
      }
    }
    checkUser();
  }, []);

  useEffect(() => {
    async function fetchPost() {
      if (!id) return;

      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        console.error("Failed to load post:", error);
        router.push("/");
        return;
      }

      setPost(data as Blog);
      setLoading(false);
    }

    fetchPost();
  }, [id, router]);

  if (loading) {
    return (
      <div className="bg-[#fdfbfb] min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="bg-[#fdfbfb] min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          
          <div className="flex justify-between items-center mb-8">
            <Link 
              href="/#blog" 
              className="inline-flex items-center gap-2 text-gray-500 hover:text-[#5a3f31] transition-colors text-sm font-semibold"
            >
              <FaArrowLeft /> Back to home
            </Link>

            {(role === "admin" || role === "manager") && (
              <Link 
                href={`/admin/blog?edit=${id}`}
                className="bg-[#5a3f31] hover:bg-[#3d261d] text-white px-5 py-2 rounded-xl font-bold text-sm transition-colors shadow-sm"
              >
                Edit Post
              </Link>
            )}
          </div>

          <article className="bg-white rounded-3xl overflow-hidden shadow-sm border border-black/5">
            <div className="w-full h-[40vh] md:h-[60vh] relative">
              <img 
                src={post.image_url} 
                alt="Blog Post Cover" 
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
            
            <div className="p-8 md:p-12">
              <div className="flex items-center gap-2 text-[12px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-4">
                <FaCalendarAlt />
                {new Date(post.created_at).toLocaleDateString(undefined, { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
              
              <div className="prose prose-lg prose-brown max-w-none text-gray-700 leading-relaxed mt-8">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {post.content}
                </ReactMarkdown>
              </div>
            </div>
          </article>

        </div>
      </main>

      <Footer />
    </div>
  );
}
