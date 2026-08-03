import React, { useState, useEffect } from 'react';
import { announcementAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { HiSpeakerphone, HiCalendar, HiUser } from 'react-icons/hi';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await announcementAPI.getAll();
        if (res.data.success) {
          setAnnouncements(res.data.announcements);
        }
      } catch (err) {
        console.error('Announcements load failure:', err);
        toast.error('Failed to load active announcements.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  return (
    <div className="max-w-4xl mx-auto font-sans">
      <div className="mb-8">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Active Maintenance Bulletins</h2>
        <p className="text-slate-500 text-xs mt-1">Updates and announcements published by the college administration cell.</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : announcements.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/60 p-12 text-center flex flex-col justify-center items-center">
          <HiSpeakerphone className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-slate-400 text-xs font-semibold">No announcements active at this time.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {announcements.map((ann) => (
            <div 
              key={ann._id} 
              className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start gap-4">
                <div className="bg-primary-50 p-3 rounded-2xl text-primary-600 shrink-0">
                  <HiSpeakerphone className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-extrabold text-slate-800 text-sm leading-snug">{ann.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed mt-2.5 font-medium whitespace-pre-line">
                    {ann.description}
                  </p>
                  
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mt-6 pt-4 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <HiUser className="w-3.5 h-3.5" /> Published by: <strong className="text-slate-700">{ann.creatorName}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <HiCalendar className="w-3.5 h-3.5" /> {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Announcements;
