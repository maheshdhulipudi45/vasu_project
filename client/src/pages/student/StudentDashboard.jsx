import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../../services/api';
import { 
  HiOutlineDocumentText, 
  HiOutlineClock, 
  HiOutlineRefresh, 
  HiOutlineCheckCircle, 
  HiOutlineMinusCircle,
  HiChevronRight
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await dashboardAPI.getStudentData();
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load student dashboard:', err);
        toast.error('Could not load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const counts = data?.counts || {
    Total: 0,
    Submitted: 0,
    'Under Review': 0,
    'In Progress': 0,
    Resolved: 0,
    Closed: 0
  };

  const statCards = [
    { label: 'Total Reported Issues', value: counts.Total, icon: <HiOutlineDocumentText className="w-6 h-6 text-primary-600" />, bg: 'bg-primary-50' },
    { label: 'Pending Issues', value: counts.Submitted, icon: <HiOutlineClock className="w-6 h-6 text-yellow-600" />, bg: 'bg-yellow-50' },
    { label: 'Under Review', value: counts['Under Review'], icon: <HiOutlineRefresh className="w-6 h-6 text-purple-600" />, bg: 'bg-purple-50' },
    { label: 'In Progress', value: counts['In Progress'], icon: <HiOutlineRefresh className="w-6 h-6 text-blue-600" />, bg: 'bg-blue-50' },
    { label: 'Resolved Issues', value: counts.Resolved, icon: <HiOutlineCheckCircle className="w-6 h-6 text-green-600" />, bg: 'bg-green-50' },
    { label: 'Closed Issues', value: counts.Closed, icon: <HiOutlineMinusCircle className="w-6 h-6 text-slate-500" />, bg: 'bg-slate-100' },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-700 to-indigo-700 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        {/* Glow rings */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full filter blur-xl translate-x-10 -translate-y-10"></div>
        <div className="relative z-10">
          <h2 className="text-xl md:text-2xl font-extrabold">Welcome back to BVC EIMS!</h2>
          <p className="mt-2 text-primary-100 text-sm max-w-xl">
            You can report electrical breakdowns, generator issues, classroom lighting faults, and track real-time technician response updates.
          </p>
          <button
            onClick={() => navigate('/student/submit')}
            className="mt-5 bg-white text-primary-700 font-bold hover:bg-slate-50 px-5 py-2.5 rounded-xl text-xs shadow-md transition-all hover:scale-105"
          >
            Report Electrical Issue
          </button>
        </div>
      </div>

      {/* Counters Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 md:gap-5">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-4`}>
              {card.icon}
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800">{card.value}</div>
              <div className="text-xs text-slate-500 font-semibold mt-1 leading-none">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Issues vs Announcements */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Issues */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-extrabold text-slate-800 text-base">Your Recent Issues</h3>
              <button 
                onClick={() => navigate('/student/my-complaints')}
                className="flex items-center gap-1 text-xs font-bold text-primary-600 hover:text-primary-700"
              >
                View All <HiChevronRight className="w-4 h-4" />
              </button>
            </div>

            {data?.recentComplaints?.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-slate-400 text-sm font-semibold">You have not reported any electrical issues yet.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {data?.recentComplaints?.map((comp) => (
                  <div 
                    key={comp._id} 
                    onClick={() => navigate(`/student/my-complaints?id=${comp._id}`)}
                    className="border border-slate-100 hover:border-primary-100 bg-slate-50/50 hover:bg-primary-50/20 p-4 rounded-2xl cursor-pointer transition-all duration-200"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-primary-600 uppercase bg-primary-50 px-2 py-0.5 rounded-full">{comp.complaintId}</span>
                        <h4 className="font-bold text-slate-800 text-sm mt-1.5 line-clamp-1">{comp.title}</h4>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                        comp.status === 'Resolved' ? 'bg-green-50 text-green-700 border border-green-200' :
                        comp.status === 'Closed' ? 'bg-slate-100 text-slate-600' :
                        'bg-yellow-50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {comp.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-500 mt-4">
                      <span>Category: <strong className="text-slate-700">{comp.category}</strong></span>
                      <span>Filed: {new Date(comp.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Announcements & Notifications Side Panel */}
        <div className="flex flex-col gap-8">
          {/* Notifications */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-800 text-base mb-4">Notifications</h3>
            {data?.notifications?.length === 0 ? (
              <p className="text-slate-400 text-xs font-semibold py-4 text-center">No notifications at this time.</p>
            ) : (
              <div className="flex flex-col gap-3.5 max-h-60 overflow-y-auto pr-1">
                {data?.notifications?.map((notif) => (
                  <div key={notif._id} className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 text-xs">
                    <p className="text-slate-700 font-medium leading-relaxed">{notif.message}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">{new Date(notif.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Announcements */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-extrabold text-slate-800 text-base">Announcements</h3>
              <button 
                onClick={() => navigate('/student/announcements')}
                className="text-xs font-bold text-primary-600 hover:underline"
              >
                View
              </button>
            </div>
            
            {data?.announcements?.length === 0 ? (
              <p className="text-slate-400 text-xs font-semibold py-4 text-center">No announcements posted.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {data?.announcements?.map((ann) => (
                  <div key={ann._id} className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
                    <h4 className="font-bold text-slate-800 text-xs hover:text-primary-600 transition-colors line-clamp-1 cursor-pointer" onClick={() => navigate('/student/announcements')}>{ann.title}</h4>
                    <p className="text-slate-500 text-[10px] line-clamp-2 mt-1">{ann.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
