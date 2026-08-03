import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { HiExclamation, HiCheckCircle, HiArrowRight, HiOutlineX } from 'react-icons/hi';

const SubmitComplaint = () => {
  const navigate = useNavigate();

  // Form Fields
  const [category, setCategory] = useState('Infrastructure');
  const [priority, setPriority] = useState('Medium');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  // Duplicate Warning Modal states
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [similarComplaint, setSimilarComplaint] = useState(null);

  // UI mappings for Electrical Issue Locations
  const electricalLocations = [
    { value: 'Infrastructure', label: 'Classroom Power, Lighting & AC' },
    { value: 'Laboratory', label: 'Computer Laboratories & UPS Units' },
    { value: 'Hostel', label: 'Hostel Blocks & Water Heaters' },
    { value: 'Library', label: 'Library Fan / Illumination System' },
    { value: 'Canteen', label: 'Canteen Outlets & Freezers' },
    { value: 'Other', label: 'General Wiring & Transformer Breakdowns' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await complaintAPI.create({
        category,
        priority,
        title,
        description,
        skipDuplicateCheck: false
      });

      if (res.data.success) {
        if (res.data.duplicateDetected) {
          setSimilarComplaint(res.data.similarComplaint);
          setShowDuplicateModal(true);
        } else {
          toast.success('Electrical issue reported successfully.');
          navigate('/student/my-complaints');
        }
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Error submitting report';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSupportExisting = async () => {
    if (!similarComplaint) return;
    setLoading(true);
    try {
      const res = await complaintAPI.support(similarComplaint._id);
      if (res.data.success) {
        toast.success('You have successfully supported this issue report.');
        setShowDuplicateModal(false);
        navigate('/student/my-complaints');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to support the issue.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewAnyway = async () => {
    setLoading(true);
    try {
      const res = await complaintAPI.create({
        category,
        priority,
        title,
        description,
        skipDuplicateCheck: true
      });

      if (res.data.success) {
        toast.success('Electrical issue reported successfully.');
        setShowDuplicateModal(false);
        navigate('/student/my-complaints');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Error submitting report.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto font-sans">
      <motion.div 
        className="bg-white rounded-3xl border border-slate-200/60 p-6 md:p-8 shadow-md relative"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Report Electrical Issue</h2>
        <p className="text-slate-500 text-xs mt-1 mb-8">Describe the breakdown clearly. Maintenance technicians will be alerted immediately.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Location/Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              >
                {electricalLocations.map((loc) => (
                  <option key={loc.value} value={loc.value}>{loc.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              >
                <option value="Low">Low - Cosmetic Repairs</option>
                <option value="Medium">Medium - Outages / Faults</option>
                <option value="High">High - Dangerous / Total Blackout</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Issue Title</label>
            <input
              type="text"
              placeholder="e.g. Projector power socket sparks in Lab 3 (min 5 characters)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              minLength={5}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Detailed Description</label>
            <textarea
              rows={5}
              placeholder="Provide exact details (Room number, equipment affected, specific faults, min 10 characters)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              minLength={10}
              maxLength={1000}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition-all flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>File Electrical Report <HiArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>
      </motion.div>

      {/* Duplicate Warning Modal */}
      <AnimatePresence>
        {showDuplicateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 md:p-8 border border-slate-100 flex flex-col gap-6"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              {/* Modal Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-100 text-amber-700 p-2.5 rounded-xl">
                    <HiExclamation className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base">Similar Issue Already Reported</h3>
                    <p className="text-[10px] font-bold text-slate-450 text-slate-400 uppercase mt-0.5 tracking-wider">Duplicate Prevention Active</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowDuplicateModal(false)}
                  className="text-slate-400 hover:text-slate-700 transition-colors focus:outline-none"
                >
                  <HiOutlineX className="w-5 h-5" />
                </button>
              </div>

              {/* Similar complaint details */}
              <div className="border border-amber-200 bg-amber-50/40 p-5 rounded-2xl">
                <div className="flex justify-between items-center pb-2 mb-2 border-b border-amber-200/50">
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full uppercase">
                    {similarComplaint?.complaintId}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    Status: <strong className="text-amber-800">{similarComplaint?.status}</strong>
                  </span>
                </div>
                <h4 className="font-bold text-slate-800 text-sm mt-1">{similarComplaint?.title}</h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">
                  {similarComplaint?.description}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 font-semibold bg-white/60 p-2.5 rounded-lg border border-amber-200/30">
                  <span>Category: <strong>{similarComplaint?.category}</strong></span>
                  <span className="text-amber-800 font-bold">👍 {similarComplaint?.supportsCount || 0} Upvotes</span>
                </div>
              </div>

              <div className="text-xs text-slate-500 leading-relaxed">
                Rather than filing a new report, we recommend supporting the existing issue. This pushes the priority higher in the technician's backlog.
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2.5 mt-2">
                <button
                  onClick={handleSupportExisting}
                  disabled={loading}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5"
                >
                  <HiCheckCircle className="w-4 h-4" /> Support Existing Issue
                </button>
                <button
                  onClick={handleCreateNewAnyway}
                  disabled={loading}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all"
                >
                  Create Separate Report Anyway
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SubmitComplaint;
