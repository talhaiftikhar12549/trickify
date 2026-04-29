"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { CalendarIcon } from "lucide-react";
import Link from "next/link";

export default function CreateTaskPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "medium",
    dueDate: ""
  });

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await api.get('/users');
        setEmployees(res.data.data.filter((u: any) => u.role === 'employee'));
      } catch (err) {
        console.error("Failed to load employees");
      }
    };
    fetchEmployees();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/tasks', formData);
      router.push('/admin/tasks');
    } catch (err) {
      console.error("Failed to create task", err);
      alert("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Create New Task">
      <div className="max-w-[720px] mx-auto bg-white rounded-xl shadow-md p-6 md:p-10">
        <h2 className="text-2xl font-semibold text-dark mb-8">New Task</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Task Title</label>
            <input
              type="text"
              required
              placeholder="Enter task title"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full h-12 px-4 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Description</label>
            <textarea
              rows={5}
              placeholder="Describe the task in detail..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full p-4 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Assign To</label>
            <select
              required
              value={formData.assignedTo}
              onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
              className="w-full h-12 px-4 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm bg-white"
            >
              <option value="" disabled>Select an employee</option>
              {employees.map((emp: any) => (
                <option key={emp._id} value={emp._id}>{emp.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Priority</label>
            <div className="flex gap-4">
              {[
                { id: 'low', label: 'Low', activeColor: 'bg-slate-600 text-white border-slate-600' },
                { id: 'medium', label: 'Medium', activeColor: 'bg-priority-medium text-white border-priority-medium' },
                { id: 'high', label: 'High', activeColor: 'bg-priority-high text-white border-priority-high' }
              ].map((p) => (
                <label 
                  key={p.id}
                  className={`flex-1 flex items-center justify-center h-12 rounded-lg border cursor-pointer transition-colors text-sm font-medium
                    ${formData.priority === p.id ? p.activeColor : 'border-border text-slate-600 hover:bg-slate-50'}`}
                >
                  <input 
                    type="radio" 
                    name="priority" 
                    value={p.id} 
                    className="sr-only"
                    checked={formData.priority === p.id}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-text-secondary">Due Date</label>
            <div className="relative">
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                className="w-full h-12 pl-4 pr-10 rounded-lg border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm"
              />
              <CalendarIcon className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-6">
            <Link 
              href="/admin/tasks"
              className="px-6 h-10 flex items-center justify-center rounded-lg border border-border text-sm font-medium text-text-secondary hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 h-10 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-70"
            >
              {loading ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
