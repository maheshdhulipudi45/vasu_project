import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { complaintAPI, replyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { 
  HiSearch, 
  HiLockOpen, 
  HiEye, 
  HiChatAlt
} from 'react-icons/hi';

const PrincipalComplaints = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  
  // Filter States
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showEscalatedOnly, setShowEscalatedOnly] = useState(false);

  // Operations state
  const [replies, setReplies] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [updateStatusVal, setUpdateStatusVal] = useState('');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [showStudentIdentity, setShowStudentIdentity] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [opLoading, setOpLoading] = useState(false);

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
        category,
        priority,
        status,
        search: searchQuery
      });
      if (res.data.success) {
        let filtered = res.data.complaints;
        if (showEscalatedOnly) {
          filtered = filtered.filter(c => c.escalated === true);
        }
        setComplaints(filtered);
        
        const urlId = searchParams.get('id');
        if (urlId) {
          const match = filtered.find(c => c._id === urlId);
          if (match) {
            handleSelectComplaint(match);
          }
        } else if (filtered.length > 0 && !selectedComplaint) {
          handleSelectComplaint(filtered[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load complaints list:', err);
      toast.error('Could not load issues catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, priority, status, searchQuery, showEscalatedOnly]);

  const handleSelectComplaint = async (complaint) => {
    setSelectedComplaint(complaint);
    setUpdateStatusVal(complaint.status);
    setStatusRemarks('');
    setShowStudentIdentity(false);
    setSearchParams({ id: complaint._id });
    setDetailsLoading(true);
    try {
      const res = await replyAPI.getByComplaint(complaint._id);
      if (res.data.success) {
        setReplies(res.data.replies);
      }
    } catch (err) {
      console.error('Failed to load replies:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setOpLoading(true);
    try {
      const res = await complaintAPI.updateStatus(
        selectedComplaint._id,
        updateStatusVal,
        statusRemarks
      );
      if (res.data.success) {
        toast.success(`Status updated to ${updateStatusVal}`);
        setStatusRemarks('');
        const updatedComplaint = { 
          ...selectedComplaint, 
          status: updateStatusVal, 
          timeline: res.data.complaint.timeline 
        };
        setSelectedComplaint(updatedComplaint);
        setComplaints(prev => prev.map(c => c._id === selectedComplaint._id ? updatedComplaint : c));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setOpLoading(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedComplaint) return;
    setOpLoading(true);
    try {
      const res = await replyAPI.create(selectedComplaint._id, replyText);
      if (res.data.success) {
        toast.success('Response posted.');
        setReplies(prev => [...prev, res.data.reply]);
        setReplyText('');
      }
    } catch {
      toast.error('Failed to post response.');
    } finally {
      setOpLoading(false);
    }
  };

  const getStatusClass = (statusVal) => {
    switch (statusVal) {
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
      {/* Filters bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between shrink-0">
        <div className="md:flex-1 relative max-w-xs w-full flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search report IDs / keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10"
            />
            <HiSearch className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
          </div>
          
          <label className="flex items-center gap-2 text-xs font-bold text-red-600 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={showEscalatedOnly}
              onChange={(e) => setShowEscalatedOnly(e.target.checked)}
              className="rounded border-slate-300 text-red-600 focus:ring-red-500 w-4 h-4"
            />
            Escalated Only
          </label>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-bold text-slate-600"
          >
            <option value="">All Locations</option>
            <option value="Infrastructure">Classroom Power</option>
            <option value="Laboratory">Computer Lab</option>
            <option value="Hostel">Hostel Block</option>
            <option value="Library">Library</option>
            <option value="Canteen">Canteen</option>
            <option value="Other">General Breakdown</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-bold text-slate-600"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-bold text-slate-600"
          >
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Split layout */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Left pane - Issues list */}
        <div className="w-full md:w-[40%] bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-y-auto p-4 flex flex-col gap-3">
          {loading ? (
            <div className="flex justify-center items-center py-20 flex-1">
              <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-20 flex-1 flex flex-col justify-center items-center">
              <HiLockOpen className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-slate-400 text-xs font-semibold">No issues matching criteria.</p>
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
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full uppercase tracking-wider">{comp.complaintId}</span>
                      {comp.escalated && (
                        <span className="text-[9px] font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Escalated</span>
                      )}
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getStatusClass(comp.status)}`}>
                      {comp.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-xs truncate">{comp.title}</h4>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-200/30 mt-1">
                    <span>{getCategoryLabel(comp.category)}</span>
                    <span className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase ${getPriorityClass(comp.priority)}`}>
                      {comp.priority}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right pane - Action Console & Timeline */}
        <div className="hidden md:flex flex-col w-[60%] bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden p-6 relative">
          {detailsLoading ? (
            <div className="absolute inset-0 bg-white/80 z-10 flex justify-center items-center">
              <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : null}

          {selectedComplaint ? (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto pr-1 gap-6">
              <div>
                {/* Header */}
                <div className="flex justify-between items-start pb-4 border-b border-slate-100 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full uppercase tracking-wider">{selectedComplaint.complaintId}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${getStatusClass(selectedComplaint.status)}`}>
                        {selectedComplaint.status}
                      </span>
                      {selectedComplaint.escalated && (
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-red-50 text-red-600 border border-red-200">
                          🚨 Escalated Check
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-slate-800 text-sm mt-3.5 leading-tight">{selectedComplaint.title}</h3>
                  </div>
                </div>

                {/* Description details */}
                <div className="mb-6">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Description Detail</h4>
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs text-slate-700 leading-relaxed font-medium">
                    {selectedComplaint.description}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-2.5 px-1">
                    <span>Category: <strong>{getCategoryLabel(selectedComplaint.category)}</strong></span>
                    <span>Reported: <strong>{new Date(selectedComplaint.createdAt).toLocaleDateString()}</strong></span>
                  </div>
                </div>

                {/* Principal-Only Feature: Reveal Student Identity */}
                <div className="mb-6 border border-slate-200/60 p-5 rounded-2xl bg-slate-50/50">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Student Profile Audit Trail</h4>
                    <button
                      onClick={() => setShowStudentIdentity(!showStudentIdentity)}
                      className="bg-primary-50 hover:bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                    >
                      <HiEye className="w-4 h-4" /> {showStudentIdentity ? 'Mask Identity' : 'Reveal Identity'}
                    </button>
                  </div>

                  {showStudentIdentity ? (
                    <div className="bg-white border border-primary-100 p-4 rounded-xl flex flex-col gap-2 shadow-sm animate-fadeIn">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-1">
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-extrabold text-sm">
                          {selectedComplaint.studentId?.name?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <h5 className="font-extrabold text-slate-800 text-xs leading-none">{selectedComplaint.studentId?.name}</h5>
                          <span className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">{selectedComplaint.studentId?.rollNumber}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600">
                        <p><strong>Email Address:</strong> <span className="font-semibold text-slate-700">{selectedComplaint.studentId?.email}</span></p>
                        <p><strong>Department:</strong> <span className="font-semibold text-slate-700">{selectedComplaint.studentId?.department}</span></p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] font-semibold italic text-slate-500 pl-1">
                      Identity is masked for Admin Staff. Click reveal button above to view student credentials.
                    </div>
                  )}
                </div>

                {/* Status Updater */}
                <form onSubmit={handleUpdateStatusSubmit} className="bg-slate-50 border border-slate-200/50 p-5 rounded-2xl mb-6">
                  <h4 className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-3">Update Status Remarks (Override Mode)</h4>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <select
                      value={updateStatusVal}
                      onChange={(e) => setUpdateStatusVal(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none col-span-1"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Remarks / override comments..."
                      value={statusRemarks}
                      onChange={(e) => setStatusRemarks(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none col-span-2"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={opLoading}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 rounded-xl text-xs uppercase tracking-wider transition-all"
                  >
                    Commit Status Update
                  </button>
                </form>

                {/* discussion feed replies */}
                <div className="mb-6">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                    <HiChatAlt className="w-4 h-4" /> Discussion Feed ({replies.length})
                  </h4>
                  <div className="flex flex-col gap-3 mb-4">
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

                  {/* Send response */}
                  <form onSubmit={handleReplySubmit} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Post a message / update..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={opLoading || !replyText.trim()}
                      className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all"
                    >
                      Post
                    </button>
                  </form>
                </div>
              </div>

              {/* Timeline track history */}
              <div className="border-t border-slate-100 pt-6 mt-auto">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">Chronological History Timeline</h4>
                <div className="relative border-l border-slate-200 ml-2 flex flex-col gap-4">
                  {selectedComplaint.timeline?.map((evt, idx) => (
                    <div key={idx} className="relative pl-6 flex flex-col gap-1">
                      <div className="absolute -left-1.5 top-1.5 w-3 h-3 bg-primary-600 rounded-full border-2 border-white"></div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{evt.status}</span>
                        <span className="text-[9px] text-slate-400">({new Date(evt.updatedAt).toLocaleDateString()})</span>
                      </div>
                      <p className="text-[11px] text-slate-500 italic">"{evt.remarks}"</p>
                      <span className="text-[9px] text-slate-400">Action by: {evt.updatedBy}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-slate-400 text-xs font-semibold">
              Select an electrical issue from the left panel to review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrincipalComplaints;
