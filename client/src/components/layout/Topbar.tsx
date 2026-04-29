"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { Search, Bell, Menu } from "lucide-react";

interface TopbarProps {
  title: string;
  onMenuClick?: () => void;
}

export default function Topbar({ title, onMenuClick }: TopbarProps) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-border sticky top-0 z-50 w-full flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-4">
        <button className="md:hidden text-slate-600" onClick={onMenuClick}>
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-lg md:text-2xl font-semibold text-dark">{title}</h1>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-60 h-10 pl-9 pr-4 rounded-lg bg-slate-50 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        
        <div className="relative cursor-pointer text-slate-600 hover:text-dark transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-status-overdue text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
            3
          </span>
        </div>
        
        <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-xs cursor-pointer shadow-sm">
          {user?.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'U'}
        </div>
      </div>
    </header>
  );
}
