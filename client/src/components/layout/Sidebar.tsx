"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  BarChart3,
  Activity,
  Settings,
  HelpCircle,
  LogOut,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar({ onNavigate, isMobile }: { onNavigate?: () => void; isMobile?: boolean } = {}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  const adminNav = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Tasks", href: "/admin/tasks", icon: CheckSquare },
    { name: "Employees", href: "/admin/employees", icon: Users },
    { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { name: "Activity Logs", href: "/admin/activity-logs", icon: Activity },
  ];

  const employeeNav = [
    { name: "Dashboard", href: "/employee/dashboard", icon: LayoutDashboard },
    { name: "My Tasks", href: "/employee/tasks", icon: CheckSquare },
  ];

  const navItems = user.role === "admin" ? adminNav : employeeNav;

  return (
    <div className={`w-[260px] ${isMobile ? 'h-full' : 'h-screen fixed left-0 top-0'} bg-white border-r border-border flex flex-col z-20`}>
      {/* Logo */}
      {!isMobile && (
        <div className="px-6 pt-6 pb-4">
          <h1 className="text-xl font-bold text-primary tracking-tight">TrickleUp</h1>
          {/* <p className="text-[11px] text-text-muted font-medium mt-0.5">Task Suite</p> */}
        </div>
      )}

      {/* New Task Button */}
      {/* <div className="px-5 mb-2">
        <Link
          href={user.role === "admin" ? "/admin/tasks/new" : "/employee/tasks"}
          onClick={onNavigate}
          className="w-full h-10 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div> */}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 flex flex-col gap-0.5">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              )}
            >
              <Icon className={cn("w-[18px] h-[18px]", isActive ? "text-primary" : "text-slate-400")} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="px-3 pb-2">
        <Link
          href="#"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-all duration-150"
        >
          <Settings className="w-[18px] h-[18px] text-slate-400" />
          Settings
        </Link>
        <Link
          href="#"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-all duration-150"
        >
          <HelpCircle className="w-[18px] h-[18px] text-slate-400" />
          Help
        </Link>
      </div>

      {/* User + Logout */}
      <div className="px-5 py-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs shrink-0">
            {user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-dark truncate">{user.name}</p>
            <p className="text-[11px] text-text-muted capitalize">{user.role}</p>
          </div>
          <button
            onClick={() => logout("Logged out successfully", "success")}
            className="p-1.5 rounded-md text-slate-400 hover:text-status-overdue hover:bg-red-50 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
