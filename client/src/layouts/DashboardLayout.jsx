import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiMenu,
  HiX,
  HiOutlineBell,
  HiShieldCheck,
  HiViewGrid,
  HiPlusCircle,
  HiDocumentText,
  HiUser,
  HiSpeakerphone,
  HiLogout,
  HiUsers,
  HiHome
} from 'react-icons/hi';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getMenu = () => {
    if (user?.role === 'student') {
      return [
        { name: 'Home Portal', path: '/', icon: <HiHome className="w-5 h-5" /> },
        { name: 'Dashboard', path: '/student/dashboard', icon: <HiViewGrid className="w-5 h-5" /> },
        { name: 'Report Issue', path: '/student/submit', icon: <HiPlusCircle className="w-5 h-5" /> },
        { name: 'My Issues', path: '/student/my-complaints', icon: <HiDocumentText className="w-5 h-5" /> },
        { name: 'Profile', path: '/student/profile', icon: <HiUser className="w-5 h-5" /> },
        { name: 'Announcements', path: '/student/announcements', icon: <HiSpeakerphone className="w-5 h-5" /> },
      ];
    } else if (user?.role === 'admin') {
      return [
        { name: 'Home Portal', path: '/', icon: <HiHome className="w-5 h-5" /> },
        { name: 'Dashboard', path: '/admin/dashboard', icon: <HiViewGrid className="w-5 h-5" /> },
        { name: 'View Issues', path: '/admin/complaints', icon: <HiDocumentText className="w-5 h-5" /> },
        { name: 'Announcements', path: '/admin/announcements', icon: <HiSpeakerphone className="w-5 h-5" /> },
        { name: 'Profile', path: '/admin/profile', icon: <HiUser className="w-5 h-5" /> },
      ];
    } else if (user?.role === 'principal') {
      return [
        { name: 'Home Portal', path: '/', icon: <HiHome className="w-5 h-5" /> },
        { name: 'Dashboard', path: '/principal/dashboard', icon: <HiViewGrid className="w-5 h-5" /> },
        { name: 'View Issues', path: '/principal/complaints', icon: <HiDocumentText className="w-5 h-5" /> },
        { name: 'Manage Admins', path: '/principal/admins', icon: <HiUsers className="w-5 h-5" /> },
        { name: 'Announcements', path: '/principal/announcements', icon: <HiSpeakerphone className="w-5 h-5" /> },
        { name: 'Profile', path: '/principal/profile', icon: <HiUser className="w-5 h-5" /> },
      ];
    }
    return [];
  };

  const menuItems = getMenu();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-gradient-to-b from-primary-950 to-primary-900 text-white p-6 shadow-xl shrink-0">
        <div className="flex items-center gap-2 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <HiShieldCheck className="w-7 h-7 text-primary-400" />
          <span className="text-lg font-bold tracking-tight">BVC EIMS</span>
        </div>

        {/* User Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
          <p className="text-xs text-primary-300 font-semibold uppercase tracking-wider">Logged in as</p>
          <h4 className="font-bold text-sm truncate mt-1">{user?.name}</h4>
          <span className="inline-block mt-2 bg-primary-500/20 text-primary-300 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border border-primary-500/30">
            {user?.role}
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 flex flex-col gap-1">
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                    : 'text-primary-200/80 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-red-300 hover:text-white hover:bg-red-500/10 rounded-xl text-sm font-semibold transition-all mt-6"
        >
          <HiLogout className="w-5 h-5" />
          Logout
        </button>
      </aside>

      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              className="fixed top-0 left-0 bottom-0 w-64 bg-primary-950 text-white p-6 z-50 md:hidden flex flex-col"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <HiShieldCheck className="w-7 h-7 text-primary-400" />
                  <span className="text-lg font-bold">BVC EIMS</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-white">
                  <HiX className="w-6 h-6" />
                </button>
              </div>

              {/* Mobile User Card */}
              <div className="bg-white/5 rounded-2xl p-4 mb-6">
                <p className="text-xs text-primary-300 font-semibold uppercase">Logged in as</p>
                <h4 className="font-bold text-sm truncate mt-1">{user?.name}</h4>
                <span className="inline-block mt-2 bg-primary-500/20 text-primary-300 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-primary-500/30">
                  {user?.role}
                </span>
              </div>

              {/* Mobile Nav Links */}
              <nav className="flex-1 flex flex-col gap-1">
                {menuItems.map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        navigate(item.path);
                        setSidebarOpen(false);
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? 'bg-primary-600 text-white shadow-md'
                          : 'text-primary-200/80 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {item.icon}
                      {item.name}
                    </button>
                  );
                })}
              </nav>

              {/* Mobile Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 text-red-300 hover:text-white hover:bg-red-500/10 rounded-xl text-sm font-semibold transition-all mt-6"
              >
                <HiLogout className="w-5 h-5" />
                Logout
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-600 hover:text-slate-900 focus:outline-none"
            >
              <HiMenu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-slate-800 hidden md:block">
              {menuItems.find((i) => i.path === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          {/* User actions / notifications */}
          <div className="flex items-center gap-4">
            {user?.role === 'student' && (
              <button 
                onClick={() => navigate('/student/dashboard')}
                className="relative text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 transition-all"
              >
                <HiOutlineBell className="w-6 h-6" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center font-bold text-primary-700 text-sm border border-primary-200">
                {user?.name?.charAt(0)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-slate-800 truncate max-w-[120px]">{user?.name}</p>
                <p className="text-[10px] text-slate-500 font-semibold capitalize leading-none mt-0.5">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Main Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
