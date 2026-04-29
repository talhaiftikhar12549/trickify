"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { Users, BarChart3, Calendar, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from "recharts";

export default function AnalyticsDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/dashboard/analytics');
        setData(res.data.data);
      } catch (error) {
        console.error("Failed to fetch analytics", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading || !data) {
    return (
      <DashboardLayout title="Analytics">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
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
          <div className="bg-white rounded-xl shadow-md p-6 h-[400px]">
             <div className="h-6 bg-slate-200 rounded w-1/2 mb-6"></div>
             <div className="h-64 bg-slate-200 rounded w-full"></div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 h-[400px]">
             <div className="h-6 bg-slate-200 rounded w-1/2 mb-6"></div>
             <div className="h-64 bg-slate-200 rounded w-full"></div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 animate-pulse">
          <div className="h-6 bg-slate-200 rounded w-1/3 mb-6"></div>
          <div className="h-64 bg-slate-200 rounded w-full"></div>
        </div>
      </DashboardLayout>
    );
  }

  // Format data for Recharts
  const barData = data.employeeStats.map((emp: any) => ({
    name: emp.employee.name.split(' ')[0],
    completed: emp.completed,
    remaining: emp.total - emp.completed,
  }));

  const pieData = [
    { name: 'Completed', value: data.taskDistribution.completed, color: '#10B981' },
    { name: 'In Progress', value: data.taskDistribution.inProgress, color: '#F59E0B' },
    { name: 'To Do', value: data.taskDistribution.todo, color: '#3B82F6' },
  ];

  return (
    <DashboardLayout title="Analytics">
      {/* ROW 1: STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard icon={<Users className="w-6 h-6 text-primary" />} iconBg="bg-primary/10" value={data.totalEmployees} label="Total Employees" />
        <StatCard icon={<BarChart3 className="w-6 h-6 text-status-completed" />} iconBg="bg-status-completed/10" value={`${data.avgCompletionRate}%`} label="Avg Completion Rate" />
        <StatCard icon={<Calendar className="w-6 h-6 text-status-todo" />} iconBg="bg-status-todo/10" value={data.taskDistribution.total} label="Total Tasks" />
        <StatCard icon={<AlertTriangle className="w-6 h-6 text-status-overdue" />} iconBg="bg-status-overdue/10" value={data.taskDistribution.inProgress} label="In Progress" />
      </div>

      {/* ROW 2: SPLIT CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-base font-semibold text-dark mb-6">Task Completion by Employee</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} tick={{ fontSize: 12, fill: '#64748B' }} />
                <RechartsTooltip cursor={{ fill: '#F8FAFC' }} />
                <Bar dataKey="completed" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} barSize={16} />
                <Bar dataKey="remaining" stackId="a" fill="#E2E8F0" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 flex flex-col">
          <h2 className="text-base font-semibold text-dark mb-6">Task Distribution by Status</h2>
          <div className="flex-1 flex flex-col md:flex-row items-center gap-6">
            <div className="h-48 w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={50} outerRadius={70} paddingAngle={2} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-4 w-full md:w-1/2">
              {pieData.map(item => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-medium text-text-secondary">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold text-dark">{item.value} ({Math.round((item.value / data.taskDistribution.total) * 100) || 0}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ROW 3: TREND CHART */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-base font-semibold text-dark mb-6">Weekly Task Completion Trend</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <RechartsTooltip />
              <Area type="monotone" dataKey="completed" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROW 4: LEADERBOARD */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <h2 className="text-base font-semibold text-dark p-6 border-b border-border">Performance Leaderboard</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                <th className="p-4 w-16 text-center">Rank</th>
                <th className="p-4">Employee</th>
                <th className="p-4 text-center">Total Tasks</th>
                <th className="p-4 text-center">Completed</th>
                <th className="p-4 text-center">Completion Rate</th>
                <th className="p-4 text-center">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.employeeStats.map((emp: any, index: number) => (
                <tr key={emp.employee._id} className={index === 0 ? "bg-amber-50/30" : "hover:bg-slate-50 transition-colors"}>
                  <td className="p-4 text-center font-bold text-slate-500">#{index + 1}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 shrink-0">
                        {emp.employee.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <span className="text-sm font-medium text-dark">{emp.employee.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-center text-sm font-medium text-dark">{emp.total}</td>
                  <td className="p-4 text-center text-sm font-medium text-status-completed">{emp.completed}</td>
                  <td className="p-4 text-center">
                    <span className="text-sm font-bold text-dark">{emp.completionRate}%</span>
                  </td>
                  <td className="p-4 text-center">
                    {emp.completionRate >= 80 ? (
                      <span className="text-status-completed text-lg">↑</span>
                    ) : emp.completionRate <= 50 ? (
                      <span className="text-status-overdue text-lg">↓</span>
                    ) : (
                      <span className="text-status-inProgress text-lg">→</span>
                    )}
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
      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="text-3xl font-bold text-dark leading-none">{value}</h3>
        <p className="text-xs font-medium text-text-secondary mt-1">{label}</p>
      </div>
    </div>
  );
}
