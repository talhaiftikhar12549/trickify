"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { Search, Plus, Mail, List, Grid } from "lucide-react";
import Link from "next/link";

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid"); // 'grid' | 'list'
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEmployees, setTotalEmployees] = useState(0);

  useEffect(() => {
    fetchEmployees();
  }, [view, page]);

  const fetchEmployees = async (searchQuery = search) => {
    setLoading(true);
    try {
      const limit = view === "grid" ? 6 : 10;
      let url = `/users?role=employee&limit=${limit}&page=${page}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      
      const res = await api.get(url);
      
      // Mock stats for demo purposes since backend doesn't return task stats per user yet
      const enhancedEmps = res.data.data.map((emp: any) => ({
        ...emp,
        stats: {
          assigned: Math.floor(Math.random() * 10) + 5,
          completed: Math.floor(Math.random() * 5) + 3,
        }
      }));
      
      setEmployees(enhancedEmps);
      setTotalPages(res.data.pagination?.pages || 1);
      setTotalEmployees(res.data.pagination?.total || 0);
    } catch (error) {
      console.error("Failed to fetch employees", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees(search);
  };

  return (
    <DashboardLayout title="Employees">
      {/* TOOLBAR */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative w-full md:w-[300px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-lg border border-border text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none bg-white shadow-sm"
            />
          </form>
          
          <div className="hidden md:flex items-center gap-1 bg-white shadow-sm p-1 rounded-lg border border-border">
            <button 
              type="button"
              onClick={() => { setView("list"); setPage(1); }} 
              className={`p-1.5 rounded-md ${view === 'list' ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              type="button"
              onClick={() => { setView("grid"); setPage(1); }} 
              className={`p-1.5 rounded-md ${view === 'grid' ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <Link 
          href="/admin/employees/new"
          className="h-10 px-4 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors w-full md:w-auto shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </Link>
      </div>

      {/* EMPLOYEE GRID/LIST */}
      {loading ? (
        view === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-md p-8 flex flex-col items-center relative">
                <div className="w-16 h-16 rounded-full bg-slate-200 mb-4"></div>
                <div className="h-6 bg-slate-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
                <div className="h-5 bg-slate-200 rounded-full w-20 mb-6"></div>
                <div className="w-full grid grid-cols-3 gap-2 text-center mb-4">
                  <div className="flex flex-col items-center"><div className="h-3 bg-slate-200 rounded w-10 mb-2"></div><div className="h-5 bg-slate-200 rounded w-6"></div></div>
                  <div className="flex flex-col items-center border-x border-slate-100"><div className="h-3 bg-slate-200 rounded w-16 mb-2"></div><div className="h-5 bg-slate-200 rounded w-6"></div></div>
                  <div className="flex flex-col items-center"><div className="h-3 bg-slate-200 rounded w-8 mb-2"></div><div className="h-5 bg-slate-200 rounded w-8"></div></div>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full mb-6"></div>
                <div className="w-full h-9 bg-slate-200 rounded-lg mt-auto"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                    <th className="p-4">Employee</th>
                    <th className="p-4">Department</th>
                    <th className="p-4 text-center">Assigned</th>
                    <th className="p-4 text-center">Completed</th>
                    <th className="p-4 text-center">Rate</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                          <div className="flex flex-col gap-1">
                            <div className="h-4 bg-slate-200 rounded w-32"></div>
                            <div className="h-3 bg-slate-200 rounded w-24"></div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="p-4 text-center"><div className="h-4 bg-slate-200 rounded w-8 mx-auto"></div></td>
                      <td className="p-4 text-center"><div className="h-4 bg-slate-200 rounded w-8 mx-auto"></div></td>
                      <td className="p-4 text-center"><div className="h-4 bg-slate-200 rounded w-12 mx-auto"></div></td>
                      <td className="p-4 text-center"><div className="h-8 bg-slate-200 rounded w-20 mx-auto"></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : employees.length === 0 ? (
        <div className="text-center p-12 text-slate-500 bg-white rounded-xl shadow-sm">No employees found.</div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((emp: any, index) => {
            const initials = emp.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
            const colors = ['bg-pink-500', 'bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-teal-500', 'bg-orange-500'];
            const bgColor = colors[index % colors.length];
            
            const rate = Math.round((emp.stats.completed / emp.stats.assigned) * 100);

            return (
              <div key={emp._id} className="bg-white rounded-xl shadow-md p-8 flex flex-col items-center relative">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold mb-4 ${bgColor}`}>
                  {initials}
                </div>
                
                <h3 className="text-lg font-bold text-dark">{emp.name}</h3>
                <p className="text-sm text-text-secondary mb-3">{emp.email}</p>
                
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium mb-6">
                  {emp.department || 'General'}
                </span>

                <div className="w-full grid grid-cols-3 gap-2 text-center mb-4">
                  <div>
                    <p className="text-xs text-text-secondary mb-1">Assigned</p>
                    <p className="text-base font-bold text-dark">{emp.stats.assigned}</p>
                  </div>
                  <div className="border-x border-border">
                    <p className="text-xs text-text-secondary mb-1">Completed</p>
                    <p className="text-base font-bold text-dark">{emp.stats.completed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary mb-1">Rate</p>
                    <p className="text-base font-bold text-dark">{rate}%</p>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-slate-100 rounded-full mb-6 overflow-hidden">
                  <div 
                    className="h-full bg-status-completed rounded-full" 
                    style={{ width: `${rate}%` }}
                  ></div>
                </div>

                <Link href={`/admin/employees/${emp._id}/tasks`} className="w-full h-9 rounded-lg border border-primary text-primary hover:bg-primary/5 flex items-center justify-center text-sm font-semibold transition-colors mt-auto">
                  View Tasks
                </Link>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-text-secondary uppercase tracking-wider border-b border-border">
                  <th className="p-4">Employee</th>
                  <th className="p-4">Department</th>
                  <th className="p-4 text-center">Assigned</th>
                  <th className="p-4 text-center">Completed</th>
                  <th className="p-4 text-center">Rate</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {employees.map((emp: any, index) => {
                  const initials = emp.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
                  const colors = ['bg-pink-500', 'bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-teal-500', 'bg-orange-500'];
                  const bgColor = colors[index % colors.length];
                  const rate = Math.round((emp.stats.completed / emp.stats.assigned) * 100);

                  return (
                    <tr key={emp._id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${bgColor} shrink-0`}>
                            {initials}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-dark">{emp.name}</p>
                            <p className="text-xs text-text-secondary">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                          {emp.department || 'General'}
                        </span>
                      </td>
                      <td className="p-4 text-center text-sm font-medium text-dark">{emp.stats.assigned}</td>
                      <td className="p-4 text-center text-sm font-medium text-status-completed">{emp.stats.completed}</td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-sm font-bold text-dark">{rate}%</span>
                          <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-status-completed rounded-full" style={{ width: `${rate}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <Link href={`/admin/employees/${emp._id}/tasks`} className="px-3 py-1.5 border border-primary text-primary hover:bg-primary/5 rounded-md text-xs font-semibold transition-colors inline-block">
                          View Tasks
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAGINATION */}
      <div className="mt-6 flex items-center justify-between bg-white rounded-xl shadow-sm p-4 border border-border/50">
        <span className="text-sm text-text-secondary">Showing {employees.length} of {totalEmployees} employees</span>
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
    </DashboardLayout>
  );
}
