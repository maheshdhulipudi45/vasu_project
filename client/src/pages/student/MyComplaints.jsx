import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { complaintAPI, replyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { 
  HiSearch, 
  HiChatAlt, 
  HiOutlineLightningBolt
} from 'react-icons/hi';

const MyComplaints = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('own'); // 'own' or 'all'
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [replies, setReplies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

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

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await complaintAPI.getAll({
        view: tab,
        search: searchQuery
      });
      if (res.data.success) {
        setComplaints(res.data.complaints);
        
        const urlId = searchParams.get('id');
        if (urlId) {
          const match = res.data.complaints.find(c => c._id === urlId);
          if (match) {
            handleSelectComplaint(match);
          }
        } else if (res.data.complaints.length > 0) {
          handleSelectComplaint(res.data.complaints[0]);
        } else {
          setSelectedComplaint(null);
        }
      }
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
      toast.error('Could not load issues list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, searchQuery]);

  const handleSelectComplaint = async (complaint) => {
    setSelectedComplaint(complaint);
    setDetailsLoading(true);
    setSearchParams({ id: complaint._id });
    try {
      const replyRes = await replyAPI.getByComplaint(complaint._id);
      if (replyRes.data.success) {
        setReplies(replyRes.data.replies);
      }
    } catch (err) {
      console.error('Failed to load replies:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSupport = async (e, complaintId) => {
    e.stopPropagation();
    try {
      const res = await complaintAPI.support(complaintId);
      if (res.data.success) {
        toast.success('Issue upvoted!');
        if (selectedComplaint && selectedComplaint._id === complaintId) {
          setSelectedComplaint(prev => ({ ...prev, supportCount: res.data.supportCount }));
        }
        setComplaints(prev => prev.map(c => c._id === complaintId ? { ...c, supportCount: res.data.supportCount } : c));
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to upvote issue';
      toast.error(message);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Submitted': return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'Under Review': return 'bg-purple-50 text-purple-700 border border-purple-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'Resolved': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Closed': return 'bg-slate-100 text-slate-600 border border-slate-200';
      default: return 'bg-slate-50 text-slate-600';
    }
  };

  const getPriorityClass = (pri) => {
    switch (pri) {
      case 'High': return 'bg-red-50 text-red-700 border border-red-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border border-amber-200';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-140px)] font-sans">
      {/* Search Header Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm shrink-0">
        {/* Toggle View Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto gap-1">
          <button
            onClick={() => { setTab('own'); setSelectedComplaint(null); }}
            className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'own' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            My Reports
          </button>
          <button
            onClick={() => { setTab('all'); setSelectedComplaint(null); }}
            className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tab === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            All Campus Issues
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500"
          />
          <HiSearch className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Left Pane - List of Issues */}
        <div className="w-full md:w-[40%] bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-y-auto p-4 flex flex-col gap-3">
          {loading ? (
            <div className="flex justify-center items-center py-20 flex-1">
              <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-20 flex-1 flex flex-col justify-center items-center">
              <HiOutlineLightningBolt className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-slate-400 text-xs font-semibold">No electrical issues found.</p>
            </div>
          ) : (
            complaints.map((comp) => {
              const isSelected = selectedComplaint?._id === comp._id;
              return (
                <div
                  key={comp._id}
                  onClick={() => handleSelectComplaint(comp)}
                  className={`p-4 rounded-2xl cursor-pointer border transition-all duration-200 flex flex-col gap-2 ${
                    isSelected
                      ? 'border-primary-600 bg-primary-50/20'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full uppercase tracking-wider">{comp.complaintId}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getStatusClass(comp.status)}`}>
                      {comp.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-xs truncate">{comp.title}</h4>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-200/30 mt-1">
                    <span>{getCategoryLabel(comp.category)}</span>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => handleSupport(e, comp._id)}
                        className="text-primary-600 hover:underline flex items-center gap-0.5"
                      >
                        👍 {comp.supportCount || 0} Upvotes
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Pane - Issue Details & History Timeline */}
        <div className="hidden md:flex flex-col w-[60%] bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden p-6 relative">
          {detailsLoading ? (
            <div className="absolute inset-0 bg-white/80 z-10 flex justify-center items-center">
              <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : null}

          {selectedComplaint ? (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto pr-1">
              <div>
                {/* Header details */}
                <div className="flex justify-between items-start pb-4 border-b border-slate-100 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full uppercase tracking-wider">{selectedComplaint.complaintId}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${getStatusClass(selectedComplaint.status)}`}>
                        {selectedComplaint.status}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${getPriorityClass(selectedComplaint.priority)}`}>
                        {selectedComplaint.priority} Priority
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-800 text-base mt-3 leading-tight">{selectedComplaint.title}</h3>
                  </div>
                  <div className="text-right">
                    <button 
                      onClick={(e) => handleSupport(e, selectedComplaint._id)}
                      className="bg-primary-50 text-primary-600 hover:bg-primary-100 border border-primary-200 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      👍 Upvote Issue ({selectedComplaint.supportCount || 0})
                    </button>
                  </div>
                </div>

                {/* Description details */}
                <div className="mb-8">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</h4>
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs text-slate-700 leading-relaxed font-medium">
                    {selectedComplaint.description}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-2.5 px-1">
                    <span>Category: <strong>{getCategoryLabel(selectedComplaint.category)}</strong></span>
                    <span>Reported: <strong>{new Date(selectedComplaint.createdAt).toLocaleDateString()}</strong></span>
                  </div>
                </div>

                {/* Official replies / replies board */}
                <div className="mb-8 border-t border-slate-100 pt-6">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-1">
                    <HiChatAlt className="w-4.5 h-4.5" /> Staff Responses ({replies.length})
                  </h4>
                  {replies.length === 0 ? (
                    <p className="text-slate-400 text-xs italic pl-1">No responses posted yet by maintenance cell.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {replies.map((rep) => (
                        <div key={rep._id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <p className="text-xs text-slate-700 leading-normal">{rep.message}</p>
                          <div className="mt-2.5 flex justify-between text-[9px] text-slate-400 font-bold border-t border-slate-200/50 pt-2">
                            <span>By: <strong>{rep.authorName} ({rep.authorRole})</strong></span>
                            <span>{new Date(rep.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline track history */}
              <div className="border-t border-slate-100 pt-6 mt-auto">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Complaint History Timeline</h4>
                <div className="relative border-l border-slate-200 ml-2.5 flex flex-col gap-4">
                  {selectedComplaint.timeline?.map((evt, idx) => (
                    <div key={idx} className="relative pl-6 flex flex-col gap-1">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 bg-primary-600 rounded-full border-2 border-white"></div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-800">{evt.status}</span>
                        <span className="text-[10px] text-slate-400 font-semibold">({new Date(evt.updatedAt).toLocaleDateString()})</span>
                      </div>
                      <p className="text-[11px] text-slate-500 italic mt-0.5">"{evt.remarks}"</p>
                      <span className="text-[9px] text-slate-450 font-bold">Updated by: {evt.updatedBy}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-slate-400 text-xs font-semibold">
              Select an electrical issue from the left panel to review details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyComplaints;
