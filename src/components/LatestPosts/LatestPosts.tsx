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
}

export const LatestPosts = memo(function LatestPosts() {
  const [posts, setPosts] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLatest() {
      const { data } = await supabase
        .from("blogs")
        .select("id, excerpt, content, image_url, created_at")
        .order("created_at", { ascending: false })
        .limit(3);

      if (data) {
        setPosts(data as Blog[]);
      }
      setLoading(false);
    }
    
    fetchLatest();

    // Optional: Realtime subscription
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

  if (posts.length === 0) return null; // Don't show the section if no blogs exist yet

  const stripMarkdown = (md: string) => {
    if (!md) return "";
    return md
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links
      .replace(/[#_*~`>-]/g, '') // Remove basic markdown symbols
      .replace(/\n/g, ' ') // Replace newlines with space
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {posts.map((post, index) => (
            <div 
              key={post.id} 
              data-aos="fade-up" 
              data-aos-delay={index * 100}
              className="bg-[#fdfbfb] rounded-2xl overflow-hidden shadow-lg border border-black/5 flex flex-col group hover:-translate-y-2 transition-transform duration-300"
            >
              <div className="relative h-56 overflow-hidden">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10 duration-300"></div>
                <img 
                  src={post.image_url} 
                  alt="Blog post cover"
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" 
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-[11px] font-bold text-[#8c6b5d] uppercase tracking-wider mb-2">
                  <FaCalendarAlt />
                  {new Date(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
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
                  className="inline-flex items-center gap-2 text-[#5a3f31] font-bold text-sm group/link hover:text-[#3d261d] transition-colors mt-auto"
                >
                  Read Full Post
                  <FaArrowRight className="transform group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
