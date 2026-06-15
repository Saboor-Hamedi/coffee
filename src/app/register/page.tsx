"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // 1. Sign up the user in Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      setMessage({ text: error.message, type: "error" });
      setLoading(false);
      return;
    }

    if (data.user) {
      // 2. We can also manually insert into our custom user_profiles table 
      // if we aren't using a database trigger.
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert([
          { 
            id: data.user.id, 
            full_name: fullName, 
            role: 'customer' // default role
          }
        ]);
        
      if (profileError) {
        // Sometimes RLS or missing table causes this, but auth succeeded.
        console.warn("Profile insert warning:", profileError.message);
      }
      
      setMessage({ text: "Registration successful! You can now sign in.", type: "success" });
      
      // Redirect to login after a short delay
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
    
    setLoading(false);
  };

  return (
    <div className="h-[100dvh] bg-[#f3eef0] flex items-center justify-center pt-12 px-4 overflow-hidden">
      <div className="bg-white max-w-md w-full p-6 sm:p-7 rounded-[24px] shadow-sm border border-black/5">
        <h1 className="text-2xl font-bold text-[#5a3411] mb-1 text-center">Create Account</h1>
        <p className="text-[#8c6b5d] text-center mb-5 text-sm">Join us to get the best coffee experience.</p>
        
        {message && (
          <div className={`p-3 mb-4 rounded-xl text-sm font-medium text-center ${
            message.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-[#5a3411] mb-1 transition-colors group-focus-within:text-[#684120]">Full Name</label>
            <input 
              type="text" 
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm"
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#5a3411] mb-1 transition-colors group-focus-within:text-[#684120]">Email</label>
            <input 
              type="email" 
              required
              autoComplete="email"
              suppressHydrationWarning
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
                autoComplete="new-password"
                suppressHydrationWarning
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm pr-10"
                placeholder="Create a password"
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
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#5a3411] text-white py-2.5 rounded-full font-medium hover:bg-[#43260c] transition-colors mt-5 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center mt-5 text-sm text-[#8c6b5d]">
          Already have an account? <Link href="/login" className="text-[#684120] font-bold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
