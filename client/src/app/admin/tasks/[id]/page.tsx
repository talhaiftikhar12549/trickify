"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { useParams, useRouter } from "next/navigation";
import { PriorityBadge } from "../page";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";

export default function TaskDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const res = await api.get(`/tasks/${id}`);
        setTask(res.data.data);
      } catch (error) {
        console.error("Failed to fetch task", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  const updateStatus = async (newStatus: string) => {
    setStatusLoading(newStatus);
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      setTask({ ...task, status: newStatus });
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setStatusLoading(null);
    }
  };

  const deleteTask = async () => {
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        await api.delete(`/tasks/${id}`);
        router.push('/admin/tasks');
      } catch (error) {
        console.error("Failed to delete task", error);
      }
    }
  };

  if (loading || !task) {
    return (
      <DashboardLayout title="Task Details">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-8 bg-white shadow-md rounded-xl p-8">
            <div className="h-8 bg-slate-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-3 mb-8">
              <div className="h-4 bg-slate-200 rounded w-full"></div>
              <div className="h-4 bg-slate-200 rounded w-5/6"></div>
              <div className="h-4 bg-slate-200 rounded w-4/6"></div>
            </div>
            <hr className="border-border mb-6" />
            <div className="h-4 bg-slate-200 rounded w-20 mb-3"></div>
            <div className="flex gap-2">
              <div className="h-10 bg-slate-200 rounded w-24"></div>
              <div className="h-10 bg-slate-200 rounded w-24"></div>
              <div className="h-10 bg-slate-200 rounded w-24"></div>
            </div>
          </div>
          <div className="lg:col-span-4 bg-white shadow-md rounded-xl p-6 h-fit space-y-6">
            <div className="h-12 bg-slate-200 rounded w-full"></div>
            <div className="h-12 bg-slate-200 rounded w-full"></div>
            <div className="h-12 bg-slate-200 rounded w-full"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const assigneeInitials = task.assignedTo?.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2) || 'U';
  const assignedByInitials = task.assignedBy?.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2) || 'A';

  return (
    <DashboardLayout title={`Tasks > ${task.title}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Task Info */}
        <div className="lg:col-span-8 bg-white shadow-md rounded-xl p-8">
          <h1 className="text-2xl font-bold text-dark mb-4">{task.title}</h1>
          <p className="text-base text-slate-700 leading-relaxed mb-8 whitespace-pre-wrap">{task.description || "No description provided."}</p>
          
          <hr className="border-border mb-6" />
          
          <div className="mb-8">
            <label className="text-xs font-medium text-text-secondary block mb-3">Status</label>
            <div className="flex flex-wrap gap-2">
              {['todo', 'in-progress', 'completed'].map((statusOption) => {
                const labels: any = { 'todo': 'To Do', 'in-progress': 'In Progress', 'completed': 'Completed' };
                const activeClasses: any = {
                  'todo': 'bg-status-todo text-white border-status-todo',
                  'in-progress': 'bg-status-inProgress text-white border-status-inProgress',
                  'completed': 'bg-status-completed text-white border-status-completed'
                };
                const isActive = task.status === statusOption;

                return (
                  <button
                    key={statusOption}
                    onClick={() => updateStatus(statusOption)}
                    disabled={statusLoading !== null}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors flex items-center gap-2 ${
                      isActive ? activeClasses[statusOption] : 'bg-slate-100 text-slate-600 border-slate-100 hover:bg-slate-200'
                    } disabled:opacity-70 disabled:cursor-not-allowed`}
                  >
                    {statusLoading === statusOption && <Loader2 className="w-4 h-4 animate-spin" />}
                    {labels[statusOption]}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-border mb-6" />

          <div>
            <h3 className="text-base font-semibold text-dark mb-6">Activity History</h3>
            <div className="relative border-l-2 border-border ml-3">
              <div className="mb-6 ml-6 relative">
                <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 rounded-full bg-status-todo ring-4 ring-white`}></span>
                <p className="text-sm text-dark"><span className="font-bold">{task.assignedBy?.name || 'Admin'}</span> created this task</p>
                <p className="text-xs text-text-muted mt-1">{format(new Date(task.createdAt), "MMM dd, yyyy 'at' h:mm a")}</p>
              </div>
              {task.completedAt && (
                <div className="mb-6 ml-6 relative">
                  <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 rounded-full bg-status-completed ring-4 ring-white`}></span>
                  <p className="text-sm text-dark"><span className="font-bold">{task.assignedTo?.name || 'User'}</span> completed this task</p>
                  <p className="text-xs text-text-muted mt-1">{format(new Date(task.completedAt), "MMM dd, yyyy 'at' h:mm a")}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Metadata */}
        <div className="lg:col-span-4 bg-white shadow-md rounded-xl p-6 h-fit">
          <div className="space-y-6">
            
            <div>
              <label className="text-xs font-medium text-text-secondary block mb-2">Assignee</label>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">{assigneeInitials}</div>
                <div>
                  <p className="text-base font-medium text-dark">{task.assignedTo?.name || "Unassigned"}</p>
                  <p className="text-xs text-text-muted">{task.assignedTo?.email}</p>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-text-secondary block mb-2">Assigned By</label>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">{assignedByInitials}</div>
                <p className="text-sm font-medium text-dark">{task.assignedBy?.name || "Admin"}</p>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-text-secondary block mb-2">Priority</label>
              <PriorityBadge priority={task.priority} />
            </div>

            <div>
              <label className="text-xs font-medium text-text-secondary block mb-2">Due Date</label>
              <div className="flex items-center gap-2 text-dark">
                <CalendarIcon className="w-4 h-4 text-slate-500" />
                <span className="text-base font-medium">{task.dueDate ? format(new Date(task.dueDate), "MMM dd, yyyy") : "No due date"}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-text-secondary block mb-1">Created</label>
              <p className="text-sm text-dark">{format(new Date(task.createdAt), "MMM dd, yyyy")}</p>
            </div>

            <hr className="border-border my-6" />

            <div className="space-y-3">
              <button className="w-full h-10 rounded-lg border border-primary text-primary font-semibold text-sm hover:bg-primary/5 transition-colors">
                Edit Task
              </button>
              <button 
                onClick={deleteTask}
                className="w-full h-10 rounded-lg text-status-overdue font-semibold text-sm hover:bg-red-50 transition-colors"
              >
                Delete Task
              </button>
            </div>

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
