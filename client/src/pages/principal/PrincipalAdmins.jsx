import React, { useState, useEffect } from 'react';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { HiPlus, HiTrash, HiShieldCheck, HiArrowLeft } from 'react-icons/hi';

const PrincipalAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await authAPI.getAdmins();
      if (res.data.success) {
        setAdmins(res.data.admins);
      }
    } catch (err) {
      console.error('Failed to load admins:', err);
      toast.error('Could not load administrative staff list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);
    try {
      const res = await authAPI.createAdmin({ name, email, password });
      if (res.data.success) {
        toast.success('Admin account created successfully.');
        setAdmins(prev => [...prev, res.data.admin]);
        resetForm();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create Admin account.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this admin account?')) return;
    try {
      const res = await authAPI.deleteAdmin(id);
      if (res.data.success) {
        toast.success('Admin account deleted.');
        setAdmins(prev => prev.filter(admin => admin._id !== id));
      }
    } catch (err) {
      toast.error('Error deleting admin account.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Manage Admin Accounts</h2>
          <p className="text-slate-500 text-xs mt-1">Register and moderate staff operators.</p>
        </div>
        {!formOpen && (
          <button
            onClick={() => setFormOpen(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all"
          >
            <HiPlus className="w-4.5 h-4.5" /> Register Admin
          </button>
        )}
      </div>

      {formOpen && (
        <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm animate-fadeIn">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-slate-800 text-sm">Create Admin Operator</h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 text-xs font-bold flex items-center gap-1">
              <HiArrowLeft className="w-3.5 h-3.5" /> Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Operator Name</label>
              <input
                type="text"
                placeholder="e.g. Electrical Supervisor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
              <input
                type="email"
                placeholder="e.g. operator@bvc.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
              <input
                type="password"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500"
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              disabled={btnLoading}
              className="md:col-span-3 bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider shadow-md transition-all mt-2"
            >
              {btnLoading ? 'Creating...' : 'Register Operator Account'}
            </button>
          </form>
        </div>
      )}

      {/* Admins ledger card list */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm">
        <h3 className="text-slate-800 font-extrabold text-xs uppercase tracking-wider mb-4">Active Staff Accounts ({admins.length})</h3>
        {admins.length === 0 ? (
          <p className="text-slate-400 text-xs italic">No admin staff registered yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {admins.map((adm) => (
              <div 
                key={adm._id} 
                className="border border-slate-100 bg-slate-50/50 p-4 rounded-2xl flex items-center justify-between hover:border-slate-200 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600 shrink-0">
                    <HiShieldCheck className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">{adm.name}</h4>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{adm.email}</p>
                  </div>
                </div>
                {/* Delete button (Protect default admin seed from deletion if needed, or allow normal delete) */}
                <button
                  onClick={() => handleDelete(adm._id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-xl transition-all"
                  title="Remove operator"
                >
                  <HiTrash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrincipalAdmins;
