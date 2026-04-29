"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { format } from "date-fns";

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);

  // filters
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [userId, setUserId] = useState("");
  const [action, setAction] = useState("");

  // pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  const [filterTrigger, setFilterTrigger] = useState(0);

  useEffect(() => {
    // Fetch users for the dropdown
    api.get('/users').then(res => setUsers(res.data.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        let url = `/activity-logs?limit=10&page=${page}`;
        if (userId) url += `&userId=${userId}`;
        if (action) url += `&action=${action}`;
        if (startDate) url += `&startDate=${startDate}`;
        if (endDate) url += `&endDate=${endDate}`;

        const res = await api.get(url);
        setLogs(res.data.logs);
        setTotalPages(res.data.pagination.pages);
        setTotalLogs(res.data.pagination.total);
      } catch (error) {
        console.error("Failed to fetch logs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [page, filterTrigger]);

  const handleApplyFilters = () => {
    if (page === 1) {
      // Already on page 1, just re-trigger
      setFilterTrigger(prev => prev + 1);
    } else {
      // Go to page 1, which triggers the useEffect
      setPage(1);
      // Also bump the trigger in case page was already 1 on next render
      setFilterTrigger(prev => prev + 1);
    }
  };

  return (
    <DashboardLayout title="Activity Logs">
      {/* FILTERS */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6 flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <input 
            type="date" 
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-9 px-3 rounded-md border border-border text-sm outline-none" 
          />
          <span className="text-sm text-text-secondary">to</span>
          <input 
            type="date" 
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-9 px-3 rounded-md border border-border text-sm outline-none" 
          />
        </div>
        <select 
          value={userId}
          onChange={(e) => { setUserId(e.target.value); setPage(1); setFilterTrigger(prev => prev + 1); }}
          className="h-9 px-3 rounded-md border border-border text-sm outline-none w-full md:w-auto bg-white"
        >
          <option value="">All Users</option>
          {users.map(u => (
            <option key={u._id} value={u._id}>{u.name}</option>
          ))}
        </select>
        <select 
          value={action}
          onChange={(e) => { setAction(e.target.value); setPage(1); setFilterTrigger(prev => prev + 1); }}
          className="h-9 px-3 rounded-md border border-border text-sm outline-none w-full md:w-auto bg-white"
        >
          <option value="">All Actions</option>
          <option value="TASK_CREATED">Task Created</option>
          <option value="STATUS_CHANGED">Status Changed</option>
          <option value="USER_LOGIN">User Login</option>
          <option value="TASK_DELETED">Task Deleted</option>
        </select>
        <button 
          onClick={handleApplyFilters}
          className="h-9 px-4 bg-primary text-white text-sm font-semibold rounded-md ml-auto w-full md:w-auto hover:bg-primary-hover transition-colors"
        >
          Apply Filters
        </button>
      </div>

      {/* TIMELINE */}
      <div className="bg-white rounded-xl shadow-md p-8">
        {loading ? (
          <div className="relative border-l-2 border-border ml-36 md:ml-48 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="mb-10 ml-8 relative">
                <span className="absolute -left-40 md:-left-52 top-1 w-32 md:w-40 text-right">
                  <div className="h-3 bg-slate-200 rounded w-full ml-auto"></div>
                </span>
                <span className="absolute -left-[41px] top-1.5 flex h-4 w-4 rounded-full bg-slate-200 ring-4 ring-white"></span>
                <div className="flex flex-col gap-2 bg-slate-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-200 shrink-0"></div>
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  </div>
                  <div className="h-3 bg-slate-200 rounded w-1/2 ml-9"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative border-l-2 border-border ml-36 md:ml-48">
            {logs.map((log: any, index) => {
              const { color, dotColor } = getLogColors(log.action);
              return (
                <div key={log._id} className="mb-10 ml-8 relative group">
                  <span className="absolute -left-40 md:-left-52 top-1 w-32 md:w-40 text-right text-xs font-medium text-text-muted">
                    {format(new Date(log.timestamp), "MMM dd, yyyy · h:mm a")}
                  </span>
                  
                  <span className={`absolute -left-[41px] top-1.5 flex h-4 w-4 rounded-full ${color} ring-4 ring-white`}></span>
                  
                  <div className="flex flex-col gap-2 bg-slate-50 p-4 rounded-lg group-hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center shrink-0 text-[10px] font-bold text-slate-600">
                        {log.userId?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                      </div>
                      <p className="text-sm text-dark leading-snug">
                        {renderActionText(log)}
                      </p>
                    </div>
                    {renderActionDetail(log)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {logs.length === 0 && !loading && (
          <div className="text-center text-slate-500 py-10">No activity logs found.</div>
        )}

        <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
          <span className="text-sm text-text-secondary">Showing {logs.length} of {totalLogs} activities</span>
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

function getLogColors(action: string) {
  switch (action) {
    case 'TASK_CREATED': return { color: 'bg-status-completed', dotColor: 'bg-status-completed' }; // Green
    case 'STATUS_CHANGED': return { color: 'bg-status-inProgress', dotColor: 'bg-status-inProgress' }; // Amber
    case 'TASK_DELETED': return { color: 'bg-status-overdue', dotColor: 'bg-status-overdue' }; // Red
    case 'USER_LOGIN': return { color: 'bg-status-todo', dotColor: 'bg-status-todo' }; // Blue
    default: return { color: 'bg-primary', dotColor: 'bg-primary' }; // Indigo
  }
}

function renderActionText(log: any) {
  const name = <span className="font-bold">{log.userId?.name || 'Unknown User'}</span>;
  const title = <span className="font-bold">{log.details?.title}</span>;

  switch (log.action) {
    case 'TASK_CREATED': return <>{name} created task {title}</>;
    case 'STATUS_CHANGED': return <>{name} changed status of {title} from <span className="font-bold">{log.details.oldStatus}</span> to <span className="font-bold">{log.details.newStatus}</span></>;
    case 'TASK_DELETED': return <>{name} deleted task {title}</>;
    case 'USER_LOGIN': return <>{name} logged into the system</>;
    default: return <>{name} performed action {log.action}</>;
  }
}

function renderActionDetail(log: any) {
  if (log.action === 'TASK_CREATED' && log.details?.assignedTo) {
    return <p className="text-xs text-text-secondary ml-9">Assigned to {log.details.assignedTo}</p>;
  }
  if (log.action === 'STATUS_CHANGED') {
    return <p className="text-xs text-text-secondary ml-9">Status updated to {log.details.newStatus}</p>;
  }
  if (log.action === 'USER_LOGIN') {
    return <p className="text-xs text-text-secondary ml-9">IP: {log.ipAddress || 'Unknown'}</p>;
  }
  return null;
}
