"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const router = useRouter();

  // Handle countdown timer for max 1 minute valid verification code
  useEffect(() => {
    if (step === 2) {
      // Reset timer to 60 whenever we enter step 2
      setTimeLeft(60);
      
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [step]); // Only trigger when step changes to 2

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Use signInWithOtp with shouldCreateUser: false to check if email exists and send OTP.
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes("signups not allowed") || error.message.toLowerCase().includes("not found")) {
        setMessage({ text: "This email is not registered.", type: "error" });
      } else {
        setMessage({ text: error.message, type: "error" });
      }
      setLoading(false);
      return;
    }

    setMessage({ text: "Verification code sent to your email.", type: "success" });
    setStep(2);
    setLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (timeLeft <= 0) {
      setMessage({ text: "Verification code has expired. Please request a new one.", type: "error" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ text: "Passwords do not match.", type: "error" });
      return;
    }

    setLoading(true);
    setMessage(null);

    // Verify OTP code
    const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email", // Since we used signInWithOtp, the type is email
    });

    if (verifyError) {
      setMessage({ text: verifyError.message, type: "error" });
      setLoading(false);
      return;
    }

    // Because 'email' logs the user in, we can safely update their password now
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      setMessage({ text: updateError.message, type: "error" });
      setLoading(false);
      return;
    }

    setMessage({ text: "Password successfully reset! Redirecting to login...", type: "success" });
    
    setTimeout(() => {
      supabase.auth.signOut().then(() => {
        router.push("/login");
      });
    }, 2000);
  };

  // When clicking Resend Code, we go back to step 1 temporarily to trigger a fresh send
  const handleResendCode = async () => {
    setStep(1);
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
    await handleSendCode(fakeEvent);
  };

  return (
    <div className="h-[100dvh] bg-[#f3eef0] flex items-center justify-center pt-12 px-4 overflow-hidden">
      <div className="bg-white max-w-md w-full p-6 sm:p-7 rounded-[24px] shadow-sm border border-black/5">
        <h1 className="text-2xl font-bold text-[#5a3411] mb-1 text-center">
          {step === 1 ? "Forgot Password" : "Reset Password"}
        </h1>
        <p className="text-[#8c6b5d] text-center mb-6 text-sm">
          {step === 1 
            ? "Enter your email to receive a verification code." 
            : "Enter the verification code and your new password."}
        </p>

        {message && (
          <div className={`p-3 mb-4 rounded-xl text-sm font-medium text-center ${
            message.type === "error" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
          }`}>
            {message.text}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendCode} className="space-y-4">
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
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#5a3411] text-white py-2.5 rounded-full font-medium hover:bg-[#43260c] transition-colors mt-5 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-[#5a3411] transition-colors group-focus-within:text-[#684120]">
                  Verification Code
                </label>
                {timeLeft > 0 ? (
                  <span className="text-sm font-medium text-red-500">{timeLeft}s left</span>
                ) : (
                  <span className="text-sm font-medium text-red-500">Expired</span>
                )}
              </div>
              <input 
                type="text" 
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={timeLeft <= 0}
                className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                placeholder="Enter 6-digit code"
              />
              {timeLeft <= 0 && (
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="text-sm text-[#684120] font-medium hover:underline mt-2 inline-block"
                >
                  Resend Code
                </button>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#5a3411] mb-1 transition-colors group-focus-within:text-[#684120]">New Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={timeLeft <= 0}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm pr-10 disabled:bg-gray-100 disabled:text-gray-400"
                  placeholder="Enter new password"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={timeLeft <= 0}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#684120] transition-colors disabled:opacity-50"
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#5a3411] mb-1 transition-colors group-focus-within:text-[#684120]">Confirm New Password</label>
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={timeLeft <= 0}
                className="w-full px-4 py-2.5 rounded-xl bg-[#fdfbfb] border border-gray-200 focus:outline-none focus:border-[#684120] focus:ring-4 focus:ring-[#684120]/10 transition-all duration-300 text-sm disabled:bg-gray-100 disabled:text-gray-400"
                placeholder="Confirm new password"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading || timeLeft <= 0}
              className="w-full bg-[#5a3411] text-white py-2.5 rounded-full font-medium hover:bg-[#43260c] transition-colors mt-5 text-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <p className="text-center mt-5 text-sm text-[#8c6b5d]">
          Remember your password? <Link href="/login" className="text-[#684120] font-bold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
