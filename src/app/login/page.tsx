"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage({ text: error.message, type: "error" });
      setLoading(false);
      return;
    }

    if (data.user) {
      setMessage({ text: "Welcome back!", type: "success" });
      
      console.log("Logged in user:", data.user.id);
      
      // Check user role, redirect accordingly
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();
        
      console.log("Profile fetched:", profile);
      console.log("Profile error (if any):", profileError);
        
      setTimeout(() => {
        if (profile?.role === 'admin' || profile?.role === 'manager') {
          router.push("/admin/dashboard");
        } else {
          router.push("/");
        }
      }, 1000);
    }
  };

  return (
    <div className="h-[100dvh] bg-[#f3eef0] flex items-center justify-center pt-12 px-4 overflow-hidden">
      <div className="bg-white max-w-md w-full p-6 sm:p-7 rounded-[24px] shadow-sm border border-black/5">
        <h1 className="text-2xl font-bold text-[#5a3411] mb-1 text-center">Welcome Back</h1>
        <p className="text-[#8c6b5d] text-center mb-6 text-sm">Please enter your details to sign in.</p>
        
        {message && (
          <div className={`p-3 mb-4 rounded-xl text-sm font-medium text-center ${
            message.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#5a3411] mb-1 transition-colors group-focus-within:text-[#684120]">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm"
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#5a3411] mb-1 transition-colors group-focus-within:text-[#684120]">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm pr-10"
                placeholder="Enter your password"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#684120] transition-colors"
              >
                {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 mt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded text-[#5a3411] focus:ring-[#5a3411]" />
              <span className="text-sm text-[#8c6b5d] whitespace-nowrap">Remember me</span>
            </label>
            <Link href="/forgot-password" className="text-sm text-[#684120] font-medium hover:underline self-start sm:self-auto">Forgot password?</Link>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#5a3411] text-white py-2.5 rounded-full font-medium hover:bg-[#43260c] transition-colors mt-5 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center mt-5 text-sm text-[#8c6b5d]">
          Don't have an account? <Link href="/register" className="text-[#684120] font-bold hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
