"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import api from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      toast.success("Login successful!");
      login(res.data.token, res.data.user);

      if (res.data.user.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/employee/dashboard");
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Invalid credentials";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#EEF2FF] flex flex-col relative overflow-hidden">
      {/* Decorative gradient blur blobs */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Navbar */}
      <header className="w-full px-8 py-6 flex items-center justify-between relative z-10">
        <div className="text-xl font-bold text-primary">TrickleUp</div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <Link href="/login" className="text-primary hover:text-primary-hover transition-colors">Login</Link>
          <Link href="#" className="text-slate-500 hover:text-slate-800 transition-colors">Help</Link>
          <Link href="/register" className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary-hover transition-colors">
            Sign Up
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-7xl mx-auto">
        {/* <div className="mb-8 text-center mt-8">
          <h1 className="text-3xl font-bold text-primary mb-2">TrickleUp</h1>
          <p className="text-sm text-slate-500 font-medium">Employee Task & Performance Tracking</p>
        </div> */}

        <div className="w-full max-w-[480px] bg-white rounded-2xl shadow-xl p-8 md:p-10 mb-12">
          <h2 className="text-xl font-semibold text-dark mb-8">Sign in to your account</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-500">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@agency.com"
                  className="w-full h-12 pl-11 pr-4 rounded-lg bg-slate-50 border-transparent focus:bg-white border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-500">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 px-4 rounded-lg bg-slate-50 border-transparent focus:bg-white border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary focus:ring-offset-0" />
                <span className="text-[13px] text-slate-500 font-medium">Remember me</span>
              </label>
              <Link href="#" className="text-[13px] text-primary hover:text-primary-hover font-medium transition-colors">
                Forgot password?
              </Link>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[#6366F1] hover:bg-[#4F46E5] text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-primary/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </div>
          </form>

          <p className="mt-8 text-[13px] text-slate-500 text-center font-medium">
            Don't have an account? <Link href="/register" className="text-primary hover:text-primary-hover transition-colors">Register</Link>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-8 py-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 relative z-10">
        <div className="font-bold text-primary mb-4 md:mb-0">TrickleUp</div>
        <div className="flex items-center gap-6 mb-4 md:mb-0">
          <Link href="#" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
          <Link href="#" className="hover:text-slate-600 transition-colors">Help Center</Link>
        </div>
        <div>
          © 2024 TrickleUp. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
