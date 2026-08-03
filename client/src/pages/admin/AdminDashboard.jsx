import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  HiOutlineDocumentText,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlineLightningBolt
} from 'react-icons/hi';

const COLORS = ['#2563eb', '#1d4ed8', '#1e40af', '#38bdf8', '#60a5fa'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardAPI.getAdminData();
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard:', err);
        toast.error('Could not load analytics metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const counts = data?.counts || { total: 0, pending: 0, highPriority: 0, today: 0 };
  const charts = data?.charts || { categoryData: [], priorityData: [], monthlyData: [] };

  const statCards = [
    { label: 'Total Reported Issues', value: counts.total, icon: <HiOutlineDocumentText className="w-6 h-6 text-primary-600" />, bg: 'bg-primary-50' },
    { label: 'Pending Issues', value: counts.pending, icon: <HiOutlineClock className="w-6 h-6 text-yellow-600" />, bg: 'bg-yellow-50' },
    { label: 'High Priority Active', value: counts.highPriority, icon: <HiOutlineExclamationCircle className="w-6 h-6 text-red-600" />, bg: 'bg-red-50' },
    { label: "Today's Reports", value: counts.today, icon: <HiOutlineLightningBolt className="w-6 h-6 text-amber-600" />, bg: 'bg-amber-50' },
  ];

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-2xl font-extrabold text-slate-800">{card.value}</div>
              <div className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-wider">{card.label}</div>
            </div>
            <div className={`w-12 h-12 ${card.bg} rounded-2xl flex items-center justify-center`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Chart 1: Category Breakdown */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm">
          <h3 className="text-slate-800 font-extrabold text-xs uppercase tracking-wider mb-6">Issues by Location/Category</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Monthly Trends */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm">
          <h3 className="text-slate-800 font-extrabold text-xs uppercase tracking-wider mb-6">Monthly Issue Inflow</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={3} dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Priority Breakdown */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm lg:col-span-2">
          <h3 className="text-slate-800 font-extrabold text-xs uppercase tracking-wider mb-6">Distribution by Priority Level</h3>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.priorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {charts.priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex flex-col gap-4">
              {charts.priorityData.map((item, idx) => (
                <div key={item.name} className="flex justify-between items-center p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <span className="w-4.5 h-4.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-sm font-semibold text-slate-700">{item.name} Priority</span>
                  </div>
                  <span className="font-extrabold text-slate-800 text-sm">{item.count} issues</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
