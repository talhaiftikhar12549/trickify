"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Eye, EyeOff, ArrowLeft, ChevronDown, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/api";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",
    department: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const calculateStrength = (pass: string) => {
    let score = 0;
    if (pass.length > 5) score++;
    if (pass.length > 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9!@#$&*]/.test(pass)) score++;
    return score;
  };

  const strength = calculateStrength(formData.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create account via server (Firebase Auth + Firestore)
      await api.post("/auth/register", formData);

      // Sign in with Firebase Auth to establish session
      await signInWithEmailAndPassword(auth, formData.email, formData.password);

      // Get user data for role-based redirect
      const res = await api.get("/auth/me");
      const userData = res.data.data;

      toast.success("Account created successfully!");

      if (userData.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/employee/dashboard");
      }
    } catch (err: unknown) {
      const axiosMsg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(axiosMsg || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#EEF2FF] flex flex-col relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>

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

      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-7xl mx-auto">
        <div className="w-full max-w-[480px] bg-white rounded-2xl shadow-xl p-8 md:p-10 mb-12">
          <h2 className="text-xl font-semibold text-dark mb-8">Create Employee Account</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-500">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="John Doe"
                className="w-full h-12 px-4 rounded-lg bg-slate-50 border-transparent focus:bg-white border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-500">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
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
                  name="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleInputChange}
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
              <div className="flex gap-1.5 mt-2">
                {[1, 2, 3, 4].map((index) => (
                  <div
                    key={index}
                    className={`h-1 w-full rounded-full transition-colors ${strength >= index ? "bg-emerald-500" : "bg-slate-200"}`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-500">Role</label>
              <div className="relative">
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full h-12 px-4 rounded-lg bg-slate-50 border-transparent focus:bg-white border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none appearance-none"
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-500">Department (Optional)</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                placeholder="e.g., Engineering, Design"
                className="w-full h-12 px-4 rounded-lg bg-slate-50 border-transparent focus:bg-white border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none placeholder:text-slate-400"
              />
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
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </div>

            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-primary hover:text-primary-hover transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Login
              </Link>
            </div>
          </form>
        </div>
      </main>

      <footer className="w-full px-8 py-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 relative z-10">
        <div className="font-bold text-primary mb-4 md:mb-0">TrickleUp</div>
        <div className="flex items-center gap-6 mb-4 md:mb-0">
          <Link href="#" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
          <Link href="#" className="hover:text-slate-600 transition-colors">Help Center</Link>
        </div>
        <div>© 2024 TrickleUp. All rights reserved.</div>
      </footer>
    </div>
  );
}
