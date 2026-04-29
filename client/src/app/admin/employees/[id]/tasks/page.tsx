"use client";

import { useState, useEffect, use } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { Search, List, Grid, MoreHorizontal, ArrowLeft, Calendar, Clock, Loader2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { StatusBadge, PriorityBadge } from "@/app/admin/tasks/page";

export default function EmployeeTasksPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const employeeId = unwrappedParams.id;

  const [tasks, setTasks] = useState([]);
  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [view, setView] = useState("list"); // 'grid' | 'list'

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  useEffect(() => {
    fetchEmployeeDetails();
  }, [employeeId]);

  useEffect(() => {
    fetchTasks();
  }, [view, page, statusFilter, employeeId]);

  const fetchEmployeeDetails = async () => {
    try {
      const res = await api.get(`/users/${employeeId}`);
      setEmployee(res.data.data);
    } catch (error) {
      console.error("Failed to fetch employee", error);
    }
  };

  const fetchTasks = async (searchQuery = search) => {
    setLoading(true);
    try {
      const limit = view === "grid" ? 6 : 10;
      let url = `/tasks?assignedTo=${employeeId}&limit=${limit}&page=${page}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      if (statusFilter) url += `&status=${statusFilter}`;

      const res = await api.get(url);
      setTasks(res.data.tasks);
      setTotalPages(res.data.pagination.pages || 1);
      setTotalTasks(res.data.pagination.total || 0);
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
    <DashboardLayout title={employee ? `${employee.name}'s Tasks` : "Employee Tasks"}>
      {/* Header with Back Button */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/employees"
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-dark transition-colors mb-2 font-medium w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Employees
          </Link>
          <h2 className="text-2xl font-bold text-dark">
            {employee ? `${employee.name}'s Assigned Tasks` : "Loading..."}
          </h2>
        </div>
      </div>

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
            className="w-full md:w-auto h-10 px-3 rounded-lg border border-border text-sm bg-white focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => { setView("list"); setPage(1); }}
              className={`p-1.5 rounded-md shadow-sm transition-colors ${view === 'list' ? 'bg-white text-primary' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setView("grid"); setPage(1); }}
              className={`p-1.5 rounded-md transition-colors ${view === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* TASK LIST / GRID */}
      {loading ? (
        <div className="flex items-center justify-center p-12 bg-white rounded-xl shadow-sm">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center text-slate-500 border border-border/50">
          No tasks found for this employee.
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task: any) => (
            <div key={task._id} className="bg-white p-6 rounded-xl shadow-sm border border-border/50 hover:border-primary/30 transition-all group flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <StatusBadge status={task.status} />
                <button className="p-1 text-slate-400 hover:bg-slate-100 rounded-md transition-colors opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              <Link href={`/admin/tasks/${task._id}`} className="text-lg font-bold text-dark hover:text-primary transition-colors line-clamp-2 mb-2">
                {task.title}
              </Link>

              <p className="text-sm text-text-secondary line-clamp-3 mb-6 flex-1">
                {task.description}
              </p>

              <div className="pt-4 border-t border-border flex items-center justify-between mt-auto">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : 'No due date'}
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                  <th className="p-4 pl-6">Task Title</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tasks.map((task: any) => (
                  <tr key={task._id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4 pl-6">
                      <Link href={`/admin/tasks/${task._id}`} className="text-sm font-semibold text-dark hover:text-primary transition-colors">
                        {task.title}
                      </Link>
                    </td>
                    <td className="p-4">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="p-4">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="p-4 text-sm font-medium text-slate-600">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : '-'}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button className="p-1.5 text-slate-400 hover:text-dark rounded-md hover:bg-slate-200 transition-all">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAGINATION */}
      {tasks.length > 0 && (
        <div className="mt-6 flex items-center justify-between bg-white rounded-xl shadow-sm p-4 border border-border/50">
          <span className="text-sm text-text-secondary font-medium">Showing {tasks.length} of {totalTasks} tasks</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 border border-border rounded-md text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
            >
              Previous
            </button>
            <button
              disabled={page === totalPages || totalPages === 0}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 border border-border rounded-md text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
