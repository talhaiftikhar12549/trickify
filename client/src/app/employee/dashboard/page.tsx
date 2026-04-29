"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";
import { ClipboardList, CheckCircle2, Clock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { PriorityBadge, StatusBadge } from "@/app/admin/tasks/page";
import { format } from "date-fns";

export default function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    const fetchMyTasks = async () => {
      try {
        const res = await api.get(`/tasks/user/${user._id}`);
        setTasks(res.data.tasks);
      } catch (error) {
        console.error("Failed to fetch tasks", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyTasks();
  }, [user]);

  if (loading || !user) {
    return (
      <DashboardLayout title="My Dashboard">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-md p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0"></div>
              <div className="flex-1 space-y-2">
                <div className="h-8 bg-slate-200 rounded w-1/2"></div>
                <div className="h-3 bg-slate-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 animate-pulse">
          <div className="bg-white rounded-xl shadow-md p-6 h-[300px]">
             <div className="h-6 bg-slate-200 rounded w-1/2 mb-6"></div>
             <div className="h-40 bg-slate-200 rounded w-full"></div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 h-[300px]">
             <div className="h-6 bg-slate-200 rounded w-1/2 mb-6"></div>
             <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 bg-slate-200 rounded w-full"></div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const completed = tasks.filter((t: any) => t.status === 'completed').length;
  const inProgress = tasks.filter((t: any) => t.status === 'in-progress').length;
  const todo = tasks.filter((t: any) => t.status === 'todo').length;

  const chartData = [
    { name: 'Completed', value: completed, color: '#10B981' },
    { name: 'In Progress', value: inProgress, color: '#F59E0B' },
    { name: 'To Do', value: todo, color: '#3B82F6' },
  ];

  // Upcoming deadlines (tasks not completed with a due date, sorted by date)
  const upcomingTasks = [...tasks]
    .filter((t: any) => t.status !== 'completed' && t.dueDate)
    .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 4);

  return (
    <DashboardLayout title="My Dashboard">
      {/* ROW 1: STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard icon={<ClipboardList className="w-6 h-6 text-primary" />} iconBg="bg-primary/10" value={tasks.length} label="Assigned to Me" />
        <StatCard icon={<CheckCircle2 className="w-6 h-6 text-status-completed" />} iconBg="bg-status-completed/10" value={completed} label="Completed" />
        <StatCard icon={<Clock className="w-6 h-6 text-status-inProgress" />} iconBg="bg-status-inProgress/10" value={inProgress} label="In Progress" />
      </div>

      {/* ROW 2: SPLIT VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-base font-semibold text-dark mb-6">My Tasks by Status</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="h-40 w-full sm:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} innerRadius={40} outerRadius={60} paddingAngle={2} dataKey="value">
                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-4 w-full sm:w-1/2">
              {chartData.map(item => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-medium text-text-secondary">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-dark">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-base font-semibold text-dark mb-6">Upcoming Deadlines</h2>
          <div className="space-y-4">
            {upcomingTasks.length === 0 ? (
              <p className="text-sm text-text-secondary text-center py-4">No upcoming deadlines.</p>
            ) : (
              upcomingTasks.map((task: any) => (
                <div key={task._id} className="flex items-center justify-between pb-4 border-b border-border last:border-0 last:pb-0">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold text-dark">{task.title}</span>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-dark block">{format(new Date(task.dueDate), 'MMM dd')}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ROW 3: TASKS TABLE */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <h2 className="text-base font-semibold text-dark p-6 border-b border-border">My Recent Tasks</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                <th className="p-4">Task Title</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Due Date</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tasks.slice(0, 5).map((task: any) => (
                <tr key={task._id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-sm font-medium text-dark">{task.title}</td>
                  <td className="p-4"><PriorityBadge priority={task.priority} /></td>
                  <td className="p-4"><StatusBadge status={task.status} /></td>
                  <td className="p-4 text-sm text-text-secondary">{task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : '-'}</td>
                  <td className="p-4 text-right">
                    <button className="px-3 py-1.5 border border-primary text-primary rounded-md text-xs font-semibold hover:bg-primary/5 transition-colors">
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, iconBg, value, label }: any) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>{icon}</div>
      <div className="flex-1">
        <h3 className="text-3xl font-bold text-dark leading-none">{value}</h3>
        <p className="text-xs font-medium text-text-secondary mt-1">{label}</p>
      </div>
    </div>
  );
}
