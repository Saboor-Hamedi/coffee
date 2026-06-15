"use client";

import { useEffect, useState, memo } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { FaArrowRight, FaCalendarAlt } from "react-icons/fa";

interface Blog {
  id: string;
  excerpt: string;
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

export const LatestPosts = memo(function LatestPosts() {
  const [posts, setPosts] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLatest() {
      const { data } = await supabase
        .from("blogs")
        .select("id, excerpt, content, image_url, created_at, author:user_profiles(first_name, last_name, full_name, avatar_url)")
        .order("created_at", { ascending: false })
        .limit(4);

      if (data) {
        setPosts(data as unknown as Blog[]);
      }
      setLoading(false);
    }
    
    fetchLatest();

    const channel = supabase
      .channel('latest-posts-blogs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'blogs' }, () => {
        fetchLatest();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-[#ccbdab] py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (posts.length === 0) return null;

  const stripMarkdown = (md: string) => {
    if (!md) return "";
    return md
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[#_*~`>-]/g, '')
      .replace(/\n/g, ' ')
      .trim();
  };

  return (
    <div className="bg-[#ccbdab] py-20" id="blog">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-[#4a3b32] mb-4" data-aos="fade-up">
            Latest Coffee News
          </h2>
          <p className="text-[#5a3f31] max-w-2xl mx-auto font-medium" data-aos="fade-up" data-aos-delay="100">
            Read our latest articles, event announcements, and deep dives into the world of coffee.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {posts.map((post, index) => {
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
            <div 
              key={post.id} 
              data-aos="fade-up" 
              data-aos-delay={index * 100}
              className="bg-[#fdfbfb] rounded-2xl overflow-hidden shadow-lg border border-black/5 flex flex-col group hover:-translate-y-2 transition-transform duration-300"
            >
              <div className="relative h-56 overflow-hidden">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10 duration-300"></div>
                <img 
                  src={post.image_url || "/coffee2.png"} 
                  alt={post.title}
                  className="w-full h-full object-contain bg-gray-50 transform group-hover:scale-105 transition-transform duration-500" 
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200">
                      {authorData?.avatar_url ? (
                        <img src={authorData.avatar_url} alt="Author" className="w-full h-full object-contain" />
                      ) : (
                        <div className="w-full h-full bg-[#5a3f31] flex items-center justify-center text-[10px] text-white font-bold">
                          {authorName.charAt(0)}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-gray-700">{authorName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#8c6b5d] uppercase tracking-wider">
                    <FaCalendarAlt />
                    {new Date(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                </div>
                
                {/* Excerpt acting as title */}
                <h3 className="text-[#3d261d] text-base font-bold mb-2 line-clamp-2 leading-tight">
                  {stripMarkdown(post.excerpt)}
                </h3>
                
                {/* Truncated stripped content */}
                <p className="text-gray-500 text-xs mb-4 line-clamp-3 leading-relaxed flex-1">
                  {stripMarkdown(post.content)}
                </p>

                <Link 
                  href={`/blog/${post.id}`}
                  className="w-full text-center py-2.5 bg-[#5a3f31]/10 hover:bg-[#5a3f31] text-[#5a3f31] hover:text-white rounded-xl font-bold text-sm transition-colors mt-auto inline-flex justify-center items-center gap-2 group/link"
                >
                  Read Full Post
                  <FaArrowRight className="transform group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          );
          })}
        </div>
      </div>
    </div>
  );
});
