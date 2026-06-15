import { Suspense } from "react";
import { BlogsContent } from "@/components/dashboard/BlogsContent";

export default function AdminBlogPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-[#5a3f31] border-t-transparent rounded-full animate-spin"></div></div>}>
      <BlogsContent />
    </Suspense>
  );
}
