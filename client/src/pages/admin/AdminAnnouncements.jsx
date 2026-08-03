import React, { useState, useEffect } from 'react';
import { announcementAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { HiSpeakerphone, HiPlusCircle, HiTrash, HiCalendar, HiUser } from 'react-icons/hi';

const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await announcementAPI.getAll();
      if (res.data.success) {
        setAnnouncements(res.data.announcements);
      }
    } catch (err) {
      toast.error('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitLoading(true);
    try {
      const res = await announcementAPI.create({ title, description });
      if (res.data.success) {
        toast.success('Bulletin announcement published!');
        setTitle('');
        setDescription('');
        setAnnouncements(prev => [res.data.announcement, ...prev]);
      }
    } catch (err) {
      toast.error('Failed to publish announcement.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;
    try {
      const res = await announcementAPI.delete(id);
      if (res.data.success) {
        toast.success('Notice deleted successfully.');
        setAnnouncements(prev => prev.filter(ann => ann._id !== id));
      }
    } catch (err) {
      toast.error('Failed to delete notice.');
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8 font-sans">
      {/* Create form card */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm sticky top-24">
          <h3 className="text-slate-800 font-extrabold text-sm uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <HiPlusCircle className="w-5 h-5 text-primary-650" /> Publish Bulletin
          </h3>
          <p className="text-slate-500 text-xs mt-1 mb-6">Broadcast college electrical maintenance notices here.</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Bulletin Title</label>
              <input
                type="text"
                placeholder="e.g. Generators checkup Block B"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Detailed Message</label>
              <textarea
                rows={4}
                placeholder="Describe shutdown timings or inspection blocks..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitLoading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all mt-2"
            >
              {submitLoading ? 'Publishing...' : 'Publish Announcement'}
            </button>
          </form>
        </div>
      </div>

      {/* Announcements List catalog */}
      <div className="lg:col-span-2 flex flex-col gap-5">
        <div className="pb-2 border-b border-slate-100 mb-2">
          <h3 className="text-slate-800 font-extrabold text-sm uppercase tracking-wider">Active Bulletins ({announcements.length})</h3>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20 bg-white rounded-3xl border border-slate-150">
            <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : announcements.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/60 p-12 text-center flex flex-col justify-center items-center">
            <HiSpeakerphone className="w-8 h-8 text-slate-300 mb-2" />
            <p className="text-slate-400 text-xs font-semibold">No announcements active.</p>
          </div>
        ) : (
          announcements.map((ann) => (
            <div 
              key={ann._id} 
              className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm flex gap-4 hover:shadow-md transition-all duration-200 relative"
            >
              <div className="bg-primary-50 p-3 rounded-2xl text-primary-650 h-fit shrink-0">
                <HiSpeakerphone className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0 pr-8">
                <h4 className="font-extrabold text-slate-800 text-sm leading-snug">{ann.title}</h4>
                <p className="text-slate-650 text-slate-600 text-xs leading-relaxed mt-2.5 font-medium whitespace-pre-line">{ann.description}</p>
                <div className="flex gap-4 text-[10px] text-slate-400 font-semibold mt-4 pt-3 border-t border-slate-100">
                  <span className="flex items-center gap-1"><HiUser className="w-3.5 h-3.5" /> By: {ann.creatorName}</span>
                  <span className="flex items-center gap-1"><HiCalendar className="w-3.5 h-3.5" /> {new Date(ann.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(ann._id)}
                className="absolute right-6 top-6 text-red-400 hover:text-red-650 hover:bg-red-50 p-2 rounded-xl transition-all"
                title="Delete bulletin notice"
              >
                <HiTrash className="w-4.5 h-4.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminAnnouncements;
