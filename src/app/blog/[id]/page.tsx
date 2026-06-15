"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar/Navbar";
import { Footer } from "@/components/Footer/Footer";
import { FaCalendarAlt, FaArrowLeft, FaClock } from "react-icons/fa";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Blog {
  id: string;
  content: string;
  image_url: string;
  created_at: string;
  author?: {
    first_name: string | null;
    last_name: string | null;
    full_name?: string | null;
    avatar_url: string | null;
  } | null;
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
        .select("*, author:user_profiles(first_name, last_name, full_name, avatar_url)")
        .eq("id", id)
        .single();

      if (error || !data) {
        console.error("Failed to load post:", error);
        router.push("/");
        return;
      }

      setPost(data as unknown as Blog);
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

  const wordCount = post.content ? post.content.split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const authorData = Array.isArray(post.author) ? post.author[0] : post.author;
  let authorName = "Coffee Team";
  if (authorData) {
    if (authorData.first_name) {
      authorName = `${authorData.first_name} ${authorData.last_name || ""}`.trim();
    } else if (authorData.full_name) {
      authorName = authorData.full_name;
    }
  }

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
                href={`/dashboard/blog?edit=${id}`}
                className="bg-[#5a3f31] hover:bg-[#3d261d] text-white px-5 py-2 rounded-xl font-bold text-sm transition-colors shadow-sm"
              >
                Edit Post
              </Link>
            )}
          </div>

          <article className="bg-white sm:rounded-3xl overflow-hidden shadow-sm sm:shadow-md border border-black/5 transform transition-all duration-500">
            {/* Hero Image Section */}
            <div className="w-full h-[30vh] sm:h-[40vh] md:h-[50vh] relative group">
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
              <img 
                src={post.image_url || "/coffee2.png"} 
                alt="Blog Post Cover" 
                className="absolute inset-0 w-full h-full object-contain bg-[#fdfbfb] transform group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            
            <div className="p-6 sm:p-10 md:p-14 lg:p-16 bg-white relative z-20 sm:-mt-10 sm:rounded-t-3xl sm:mx-4 md:mx-8">
              
              {/* Author Info & Meta */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 border-b border-gray-100 pb-4 sm:pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 border border-gray-100 shrink-0">
                    {authorData?.avatar_url ? (
                      <img src={authorData.avatar_url} alt="Author" className="w-full h-full object-contain" />
                    ) : (
                      <div className="w-full h-full bg-[#5a3f31] flex items-center justify-center text-[14px] text-white font-bold">
                        {authorName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-[13px] font-bold text-[#3d261d]">{authorName}</div>
                    <div className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">Author</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-[12px] font-bold text-[#8c6b5d] uppercase tracking-wider">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt />
                    {new Date(post.created_at).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="w-1 h-1 bg-[#8c6b5d] rounded-full hidden sm:block"></div>
                  <div className="flex items-center gap-2">
                    <FaClock />
                    {readTime} min read
                  </div>
                </div>
              </div>
              
              <div className="prose prose-base max-w-none text-gray-700 leading-relaxed
                prose-headings:text-[#3d261d] prose-headings:font-black prose-headings:tracking-tight
                prose-h1:text-3xl sm:prose-h1:text-4xl
                prose-h2:text-2xl sm:prose-h2:text-3xl
                prose-h3:text-xl sm:prose-h3:text-2xl
                prose-p:text-[15px] sm:prose-p:text-base prose-p:text-gray-600 prose-p:leading-loose
                prose-a:text-[#5a3f31] prose-a:font-semibold hover:prose-a:text-[#8c6b5d] prose-a:transition-colors
                prose-strong:text-[#3d261d] prose-strong:font-bold
                prose-blockquote:border-l-4 prose-blockquote:border-[#8c6b5d] prose-blockquote:bg-[#fdfbfb] prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:italic prose-blockquote:rounded-r-xl
                prose-img:rounded-2xl sm:prose-img:rounded-3xl prose-img:shadow-md prose-img:w-full prose-img:object-contain prose-img:bg-[#fdfbfb]
                prose-ul:list-disc prose-ol:list-decimal prose-li:marker:text-[#8c6b5d]">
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
