"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { ClipboardList, CheckCircle2, Clock, AlertTriangle, FileDown } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { formatDistanceToNow } from "date-fns";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/summary');
        setData(res.data.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return (
      <DashboardLayout title="Dashboard">
        {/* Skeleton: Header */}
        <div className="mb-8 animate-pulse">
          <div className="h-7 bg-slate-200 rounded w-48 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-80"></div>
        </div>
        {/* Skeleton: Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-border/50 p-6">
              <div className="w-12 h-12 rounded-full bg-slate-200 mb-4"></div>
              <div className="h-8 bg-slate-200 rounded w-16 mb-2"></div>
              <div className="h-4 bg-slate-200 rounded w-24"></div>
            </div>
          ))}
        </div>
        {/* Skeleton: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 animate-pulse">
          <div className="lg:col-span-7 bg-white rounded-xl shadow-sm border border-border/50 p-6 h-[380px]">
            <div className="h-6 bg-slate-200 rounded w-1/3 mb-6"></div>
            <div className="w-44 h-44 rounded-full bg-slate-200 mx-auto mt-8"></div>
          </div>
          <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-border/50 p-6 h-[380px]">
            <div className="h-6 bg-slate-200 rounded w-1/3 mb-6"></div>
            <div className="space-y-5 mt-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-full"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Skeleton: Team Performance */}
        <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden animate-pulse">
          <div className="p-6 flex justify-between items-center border-b border-border">
            <div className="h-6 bg-slate-200 rounded w-44"></div>
            <div className="h-9 bg-slate-200 rounded w-28"></div>
          </div>
          <div className="p-0">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-border last:border-0">
                <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                <div className="h-4 bg-slate-200 rounded w-28"></div>
                <div className="flex-1"></div>
                <div className="h-4 bg-slate-200 rounded w-8"></div>
                <div className="h-4 bg-slate-200 rounded w-8"></div>
                <div className="h-4 bg-slate-200 rounded w-8"></div>
                <div className="h-4 bg-slate-200 rounded w-24"></div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const { stats, recentActivity, teamPerformance } = data;

  const total = stats.totalTasks || 1;
  const completionPercent = Math.round((stats.completed / total) * 100);

  const chartData = [
    { name: 'To Do', value: stats.todo, color: '#6366F1', percent: Math.round((stats.todo / total) * 100) },
    { name: 'In Progress', value: stats.inProgress, color: '#F59E0B', percent: Math.round((stats.inProgress / total) * 100) },
    { name: 'Completed', value: stats.completed, color: '#10B981', percent: Math.round((stats.completed / total) * 100) },
  ];

  const statCards = [
    {
      icon: <ClipboardList className="w-6 h-6 text-primary" />,
      iconBg: "bg-primary/10",
      borderColor: "border-t-primary",
      value: stats.totalTasks,
      label: "Total Tasks",
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-status-completed" />,
      iconBg: "bg-status-completed/10",
      borderColor: "border-t-status-completed",
      value: stats.completed,
      label: "Completed",
    },
    {
      icon: <Clock className="w-6 h-6 text-status-inProgress" />,
      iconBg: "bg-status-inProgress/10",
      borderColor: "border-t-status-inProgress",
      value: stats.inProgress,
      label: "In Progress",
    },
    {
      icon: <AlertTriangle className="w-6 h-6 text-status-overdue" />,
      iconBg: "bg-status-overdue/10",
      borderColor: "border-t-status-overdue",
      value: stats.overdue,
      label: "Overdue",
    },
  ];

  const avatarColors = ['bg-pink-500', 'bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-teal-500', 'bg-orange-500', 'bg-rose-500', 'bg-cyan-500'];

  return (
    <DashboardLayout title="Dashboard">
      {/* HEADER */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-dark">Day at a Trickle Up</h2>
        <p className="text-sm text-text-secondary mt-1">Welcome back, Manager. Here is your team&apos;s pulse.</p>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, i) => (
          <div key={i} className={`bg-white rounded-xl shadow-sm border border-border/50 border-t-4 ${card.borderColor} p-6`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${card.iconBg}`}>
              {card.icon}
            </div>
            <h3 className="text-3xl font-bold text-dark">{card.value}</h3>
            <p className="text-sm text-text-secondary mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* ROW 2: TASK OVERVIEW + RECENT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Task Overview */}
        <div className="lg:col-span-7 bg-white rounded-xl shadow-sm border border-border/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-dark">Task Overview</h2>
            <button className="text-sm text-primary hover:underline font-medium">View Detailed Report</button>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="h-56 w-full md:w-1/2 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* Center label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-dark">{completionPercent}%</span>
                <span className="text-xs text-text-secondary">Complete</span>
              </div>
            </div>
            <div className="flex flex-col gap-5 w-full md:w-1/2">
              {chartData.map(item => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-medium text-text-secondary">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-dark">{item.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-border/50 p-6">
          <h2 className="text-lg font-semibold text-dark mb-5">Recent Activity</h2>
          <div className="space-y-0 max-h-[300px] overflow-y-auto pr-1">
            {recentActivity.map((log: any, index: number) => {
              const initials = log.userId?.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2) || 'U';
              const color = avatarColors[index % avatarColors.length];
              return (
                <div key={log._id} className={`flex gap-3 py-3.5 ${index !== recentActivity.length - 1 ? 'border-b border-border/60' : ''}`}>
                  <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center shrink-0 text-[11px] font-bold text-white`}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-dark leading-snug">
                      <span className="font-semibold">{log.userId?.name || 'Unknown User'}</span>
                      {' '}{formatAction(log.action, log.details)}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ROW 3: TEAM PERFORMANCE */}
      <div className="bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b border-border">
          <h2 className="text-lg font-semibold text-dark">Team Performance</h2>
          <button className="h-9 px-4 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors shadow-sm">
            <FileDown className="w-4 h-4" />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                <th className="p-4 pl-6">Employee</th>
                <th className="p-4 text-center">Assigned</th>
                <th className="p-4 text-center">Completed</th>
                <th className="p-4 text-center">In Progress</th>
                <th className="p-4">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {(teamPerformance || []).map((emp: any, index: number) => {
                const initials = emp.name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
                const color = avatarColors[index % avatarColors.length];
                const rateColor = emp.completionRate >= 80 ? 'bg-status-completed' : emp.completionRate >= 50 ? 'bg-status-inProgress' : 'bg-status-overdue';

                return (
                  <tr key={emp._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                          {initials}
                        </div>
                        <span className="text-sm font-medium text-dark">{emp.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center text-sm font-medium text-dark">{emp.assigned}</td>
                    <td className="p-4 text-center text-sm font-medium text-status-completed">{emp.completed}</td>
                    <td className="p-4 text-center text-sm font-medium text-status-inProgress">{emp.inProgress}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[120px]">
                          <div className={`h-full ${rateColor} rounded-full transition-all duration-500`} style={{ width: `${emp.completionRate}%` }}></div>
                        </div>
                        <span className="text-sm font-bold text-dark w-10">{emp.completionRate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {(!teamPerformance || teamPerformance.length === 0) && (
            <div className="text-center py-10 text-sm text-text-secondary">No team data available.</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function formatAction(action: string, details: any) {
  switch (action) {
    case 'TASK_CREATED': return `created task '${details.title}'`;
    case 'STATUS_CHANGED': return `changed status of '${details.title}' to ${details.newStatus}`;
    case 'USER_LOGIN': return `logged into the system`;
    case 'TASK_DELETED': return `deleted task '${details.title}'`;
    default: return `performed action ${action}`;
  }
}
