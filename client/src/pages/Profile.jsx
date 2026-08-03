import React from 'react';
import { useAuth } from '../context/AuthContext';
import { HiOutlineUser, HiOutlineMail, HiOutlineAcademicCap, HiOutlineShieldCheck } from 'react-icons/hi';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto font-sans">
      <div className="bg-white rounded-3xl border border-slate-200/60 p-6 md:p-8 shadow-md">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Your Profile Details</h2>
        <p className="text-slate-500 text-xs mt-1 mb-8">Official account credentials registered on the BVC EIMS Portal.</p>

        {/* Profile Card banner */}
        <div className="flex items-center gap-4 bg-gradient-to-r from-primary-50 to-primary-100/30 p-6 rounded-2xl border border-primary-100 mb-8">
          <div className="w-16 h-16 rounded-full bg-primary-600 border-4 border-white flex items-center justify-center font-extrabold text-white text-2xl shadow-md">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <h3 className="font-extrabold text-slate-800 text-base leading-tight">{user?.name}</h3>
            <span className="inline-block bg-primary-100/60 border border-primary-200/40 text-primary-700 text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mt-1.5 tracking-wider">
              System Role: {user?.role}
            </span>
          </div>
        </div>

        {/* Info Grid */}
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/20">
            <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600 shrink-0">
              <HiOutlineUser className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Name</h4>
              <p className="text-slate-800 text-xs font-bold mt-0.5">{user?.name}</p>
            </div>
          </div>

          {user?.rollNumber && (
            <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/20">
              <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600 shrink-0">
                <HiOutlineAcademicCap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Roll Number</h4>
                <p className="text-slate-800 text-xs font-bold mt-0.5">{user.rollNumber}</p>
              </div>
            </div>
          )}

          {user?.email && (
            <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/20">
              <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600 shrink-0">
                <HiOutlineMail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</h4>
                <p className="text-slate-800 text-xs font-bold mt-0.5">{user.email}</p>
              </div>
            </div>
          )}

          {user?.department && (
            <div className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/20">
              <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600 shrink-0">
                <HiOutlineShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department / Stream</h4>
                <p className="text-slate-800 text-xs font-bold mt-0.5">{user.department}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
