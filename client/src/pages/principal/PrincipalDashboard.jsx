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
  Legend
} from 'recharts';
import {
  HiUserGroup,
  HiShieldCheck,
  HiExclamation,
  HiDocumentReport,
  HiOutlineClock
} from 'react-icons/hi';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

const PrincipalDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardAPI.getPrincipalData();
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load Principal dashboard:', err);
        toast.error('Could not load analytical statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const getCategoryLabel = (cat) => {
    switch (cat) {
      case 'Infrastructure': return 'Classroom Power';
      case 'Laboratory': return 'Computer Lab';
      case 'Hostel': return 'Hostel Block';
      case 'Library': return 'Library Fan/Light';
      case 'Canteen': return 'Canteen Freezer';
      case 'Other': return 'General Breakdown';
      default: return cat;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const counts = data?.counts || { totalStudents: 0, totalAdmins: 0, escalatedComplaints: 0, totalComplaints: 0 };
  const analytics = data?.analytics || { resolutionRate: 0, averageResolutionTimeHours: 0, categoryCounts: [], performanceData: [] };

  const statCards = [
    { label: 'Total Registered Students', value: counts.totalStudents, icon: <HiUserGroup className="w-6 h-6 text-primary-600" />, bg: 'bg-primary-50' },
    { label: 'Active Maintenance Admins', value: counts.totalAdmins, icon: <HiShieldCheck className="w-6 h-6 text-emerald-600" />, bg: 'bg-emerald-50' },
    { label: 'Escalated to Principal', value: counts.escalatedComplaints, icon: <HiExclamation className="w-6 h-6 text-red-600" />, bg: 'bg-red-50' },
    { label: 'Total Filed Electrical Issues', value: counts.totalComplaints, icon: <HiDocumentReport className="w-6 h-6 text-indigo-600" />, bg: 'bg-indigo-50' },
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
            <div className={`w-12 h-12 ${card.bg} rounded-2xl flex items-center justify-center shadow-sm`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics widgets row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Widget 1: Resolution Rate */}
        <div className="bg-gradient-to-br from-primary-900 to-indigo-950 text-white p-6 md:p-8 rounded-3xl shadow-xl flex items-center justify-between">
          <div className="max-w-[60%]">
            <h3 className="text-xs text-primary-200 font-bold uppercase tracking-wider">Overall Resolution Rate</h3>
            <p className="mt-3 text-slate-300 text-[11px] leading-relaxed">
              Percentage of total reported issues that have been fully resolved or closed by maintenance admins.
            </p>
            <div className="text-3xl font-extrabold mt-6">{analytics.resolutionRate}%</div>
          </div>
          <div className="relative flex items-center justify-center w-28 h-28 rounded-full border-8 border-white/10 shrink-0">
            <div className="absolute font-extrabold text-lg">{analytics.resolutionRate}%</div>
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="44"
                className="stroke-primary-500 fill-none"
                strokeWidth="8"
                strokeDasharray="276.4"
                strokeDashoffset={276.4 - (276.4 * analytics.resolutionRate) / 100}
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Widget 2: Avg Resolution Time */}
        <div className="bg-white border border-slate-200/60 p-6 md:p-8 rounded-3xl shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Resolution Time</h3>
            <p className="text-slate-500 text-xs mt-3 leading-relaxed max-w-sm">
              Average interval calculated between the issue lodgement date and the technician's completed repair update.
            </p>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-800">{analytics.averageResolutionTimeHours}</span>
              <span className="text-xs font-bold text-slate-500 uppercase">hours</span>
            </div>
          </div>
          <div className="w-20 h-20 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-bold shrink-0">
            <HiOutlineClock className="w-8 h-8 text-primary-600" />
          </div>
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Performance Chart: Submissions vs Resolutions */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm lg:col-span-2">
          <h3 className="text-slate-800 font-extrabold text-xs uppercase tracking-wider mb-6">Submitted vs Resolved Performance</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                <Bar dataKey="submitted" name="Lodged Issues" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved Issues" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (Principal view) */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-sm">
          <h3 className="text-slate-800 font-extrabold text-xs uppercase tracking-wider mb-6">Issues by Category</h3>
          <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
            {analytics.categoryCounts.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-10 font-semibold">No issues to analyze.</p>
            ) : (
              analytics.categoryCounts.map((item, idx) => (
                <div key={item._id} className="flex justify-between items-center p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-xs font-semibold text-slate-700">{getCategoryLabel(item._id)}</span>
                  </div>
                  <span className="font-extrabold text-slate-800 text-xs">{item.count} issues</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrincipalDashboard;
