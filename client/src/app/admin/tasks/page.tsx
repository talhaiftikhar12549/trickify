"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { Search, Plus, List, Grid, MoreHorizontal, Loader2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function TaskListPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  useEffect(() => {
    fetchTasks();
  }, [statusFilter, dateRange, startDate, endDate, page]);

  const fetchTasks = async (searchQuery = search) => {
    setLoading(true);
    try {
      let url = `/tasks?limit=10&page=${page}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (dateRange) url += `&dateRange=${dateRange}`;
      if (dateRange === 'custom' && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }
      
      const res = await api.get(url);
      setTasks(res.data.tasks);
      setTotalPages(res.data.pagination.pages);
      setTotalTasks(res.data.pagination.total);
    } catch (error) {
      console.error("Failed to fetch tasks", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTasks(search);
  };

  return (
    <DashboardLayout title="Tasks">
      {/* TOOLBAR */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative w-full md:w-[300px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-lg border border-border text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none"
            />
          </form>
          
          <select 
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="h-10 px-3 rounded-lg border border-border text-sm bg-white focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select 
            value={dateRange}
            onChange={(e) => { setDateRange(e.target.value); setPage(1); }}
            className="h-10 px-3 rounded-lg border border-border text-sm bg-white focus:outline-none"
          >
            <option value="">All Time</option>
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
            <option value="custom">Custom Date</option>
          </select>

          {dateRange === 'custom' && (
            <div className="flex items-center gap-2">
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => { setStartDate(e.target.value); setPage(1); }} 
                className="h-10 px-3 rounded-lg border border-border text-sm bg-white focus:outline-none" 
              />
              <span className="text-slate-400">-</span>
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => { setEndDate(e.target.value); setPage(1); }} 
                className="h-10 px-3 rounded-lg border border-border text-sm bg-white focus:outline-none" 
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button className="p-1.5 rounded-md bg-white shadow-sm text-primary"><List className="w-4 h-4" /></button>
            <button className="p-1.5 rounded-md text-slate-400 hover:text-slate-600"><Grid className="w-4 h-4" /></button>
          </div>
          <Link 
            href="/admin/tasks/new"
            className="h-10 px-4 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors w-full md:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            New Task
          </Link>
        </div>
      </div>

      {/* TASK TABLE */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                <th className="p-4 w-12"><input type="checkbox" className="rounded border-slate-300" /></th>
                <th className="p-4">Task Title</th>
                <th className="p-4">Assignee</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Due Date</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-4"><div className="h-4 w-4 bg-slate-200 rounded"></div></td>
                    <td className="p-4"><div className="h-4 w-3/4 bg-slate-200 rounded"></div></td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-slate-200"></div>
                        <div className="h-4 w-20 bg-slate-200 rounded"></div>
                      </div>
                    </td>
                    <td className="p-4"><div className="h-6 w-16 bg-slate-200 rounded-full"></div></td>
                    <td className="p-4"><div className="h-6 w-20 bg-slate-200 rounded-full"></div></td>
                    <td className="p-4"><div className="h-4 w-24 bg-slate-200 rounded"></div></td>
                    <td className="p-4"><div className="h-6 w-6 bg-slate-200 rounded mx-auto"></div></td>
                  </tr>
                ))
              ) : tasks.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-sm text-slate-500">No tasks found.</td></tr>
              ) : (
                tasks.map((task: any) => (
                  <tr key={task._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4"><input type="checkbox" className="rounded border-slate-300" /></td>
                    <td className="p-4">
                      <Link href={`/admin/tasks/${task._id}`} className="text-sm font-medium text-dark hover:text-primary transition-colors">
                        {task.title}
                      </Link>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 shrink-0">
                          {task.assignedTo?.name?.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <span className="text-sm text-text-secondary">{task.assignedTo?.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="p-4">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="p-4 text-sm text-text-secondary">
                      {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : '-'}
                    </td>
                    <td className="p-4 text-center">
                      <button className="p-1.5 text-slate-400 hover:text-dark rounded-md hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-border flex items-center justify-between">
          <span className="text-sm text-text-secondary">Showing {tasks.length} of {totalTasks} tasks</span>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(page - 1)} 
              className="px-3 py-1.5 border border-border rounded-md text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
            >
              Previous
            </button>
            <button 
              disabled={page === totalPages || totalPages === 0} 
              onClick={() => setPage(page + 1)} 
              className="px-3 py-1.5 border border-border rounded-md text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Badge Helpers
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string, classes: string }> = {
    'todo': { label: 'To Do', classes: 'bg-status-todo text-white' },
    'in-progress': { label: 'In Progress', classes: 'bg-status-inProgress text-white' },
    'completed': { label: 'Completed', classes: 'bg-status-completed text-white' },
  };
  const config = map[status] || map['todo'];
  
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap", config.classes)}>
      {config.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string, classes: string }> = {
    'low': { label: 'Low', classes: 'bg-slate-200 text-slate-700' },
    'medium': { label: 'Medium', classes: 'bg-priority-medium text-white' },
    'high': { label: 'High', classes: 'bg-priority-high text-white' },
  };
  const config = map[priority] || map['medium'];
  
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap", config.classes)}>
      {config.label}
    </span>
  );
}
