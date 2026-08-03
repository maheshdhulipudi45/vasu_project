import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiShieldCheck,
  HiArrowLeft,
  HiOutlineLightningBolt as LightningIcon,
  HiOutlineMail as MailIcon,
  HiOutlineLockClosed as LockIcon,
  HiOutlineUser as UserIcon,
  HiEye as EyeIcon,
  HiEyeOff as EyeOffIcon
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const Login = () => {
  const { login, registerStudent } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Role tab: 'student', 'admin', 'principal'
  const [role, setRole] = useState('student');
  const [isRegistering, setIsRegistering] = useState(false);

  // Form Fields
  const [rollNumber, setRollNumber] = useState('');
  const [name, setName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [staffEmail, setStaffEmail] = useState(''); // for admin/principal login
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Extra UI States
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const urlRole = searchParams.get('role');
    if (urlRole && ['student', 'admin', 'principal'].includes(urlRole)) {
      setRole(urlRole);
    }
  }, [searchParams]);

  const resetForm = () => {
    setRollNumber('');
    setName('');
    setStudentEmail('');
    setStaffEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let credentials = {};
      if (role === 'student') {
        const emailVal = studentEmail.trim().toLowerCase();
        
        // 1. Email Domain validation
        if (!emailVal.endsWith('@student.bvc.in')) {
          toast.error('Only @student.bvc.in emails are permitted for student login.');
          setLoading(false);
          return;
        }

        // 2. Extract Roll Number prefix from student email
        const rollPrefix = emailVal.split('@')[0].toUpperCase();
        credentials = { rollNumber: rollPrefix, password };
      } else {
        credentials = { email: staffEmail, password };
      }

      const userData = await login(role, credentials);
      if (userData) {
        navigate(`/${role}/dashboard`);
      }
    } catch (err) {
      // Handled by AuthContext toast
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const emailVal = studentEmail.trim().toLowerCase();
    const rollVal = rollNumber.trim().toUpperCase();

    // 1. Email Domain validation
    if (!emailVal.endsWith('@student.bvc.in')) {
      return toast.error('Email must belong to @student.bvc.in domain.');
    }

    // 2. Prefix matching validation
    const emailPrefix = emailVal.split('@')[0].toUpperCase();
    if (emailPrefix !== rollVal) {
      return toast.error(`Roll Number (${rollVal}) does not match your email prefix (${emailPrefix}@student.bvc.in).`);
    }

    if (password !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);
    try {
      const studentData = {
        rollNumber: rollVal,
        name: name.trim(),
        email: emailVal,
        department: 'Computer Science', 
        year: 4, 
        password,
        confirmPassword
      };

      const success = await registerStudent(studentData);
      if (success) {
        setIsRegistering(false);
        resetForm();
      }
    } catch (err) {
      // Handled by AuthContext toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      {/* LEFT PANEL: Campus Photo Background with overlays */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-100"
          style={{ backgroundImage: `url('/bvc_campus.png')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/95 via-primary-950/80 to-slate-900/40" />

        {/* Animated glowing blobs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-primary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>

        {/* Branding & Overlay details */}
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg">
              <LightningIcon className="w-6 h-6 text-primary-400 animate-pulse" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
              BVC EIMS Portal
            </span>
          </div>

          <div className="max-w-md">
            <motion.h1 
              className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight bg-gradient-to-r from-white via-primary-100 to-primary-200 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              BVC College Electrical Issue Management System
            </motion.h1>
            <motion.p 
              className="text-slate-300 text-xs mt-4 leading-relaxed font-semibold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              A modern digital platform for reporting, tracking, and resolving electrical issues efficiently across the BVC College campus.
            </motion.p>
          </div>

          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            © 2026 BVC Institutions. All rights reserved.
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Form fields with clean labels and centered icons */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
        {/* Glow circles */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 pointer-events-none -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-50 rounded-full mix-blend-multiply filter blur-3xl opacity-40 pointer-events-none -z-10"></div>

        <div className="max-w-md w-full">
          {/* Back button */}
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-sm font-semibold mb-8 transition-colors"
          >
            <HiArrowLeft className="w-4 h-4" /> Back to Home
          </button>

          {/* Mobile logo header */}
          <div className="flex flex-col mb-8 lg:items-start items-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-600 shadow-lg shadow-primary-500/20 text-white mb-4 lg:hidden">
              <LightningIcon className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sign In to EIMS</h2>
            <p className="text-slate-500 text-xs mt-1">Select your access portal below</p>
          </div>

          {/* Form Container */}
          <div className="glass-card shadow-2xl rounded-3xl border border-white/60 p-6 md:p-8">
            {/* Roles selector */}
            <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-6 gap-1">
              {[
                { id: 'student', label: 'Student' },
                { id: 'admin', label: 'Admin Staff' },
                { id: 'principal', label: 'Principal' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setRole(tab.id);
                    setIsRegistering(false);
                    resetForm();
                  }}
                  className={`flex-1 text-center py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 ${
                    role === tab.id
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {!isRegistering ? (
                /* LOGIN FORM */
                <motion.form
                  key={`${role}-login`}
                  onSubmit={handleLoginSubmit}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-5"
                >
                  {role === 'student' ? (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Student Email</label>
                      <div className="relative flex items-center">
                        <MailIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                        <input
                          type="email"
                          value={studentEmail}
                          onChange={(e) => setStudentEmail(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                      <div className="relative flex items-center">
                        <MailIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                        <input
                          type="email"
                          value={staffEmail}
                          onChange={(e) => setStaffEmail(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                    <div className="relative flex items-center">
                      <LockIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-11 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-slate-450 hover:text-slate-700 focus:outline-none"
                      >
                        {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Extra layout checks */}
                  <div className="flex justify-between items-center px-1 text-xs">
                    <label className="flex items-center gap-1.5 text-slate-500 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
                      />
                      Remember Me
                    </label>
                    <button
                      type="button"
                      onClick={() => toast.error('Contact Admin Cell to reset passcode.')}
                      className="text-primary-600 font-bold hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider shadow-md hover:scale-[1.01] transition-all mt-2 flex justify-center items-center gap-2"
                  >
                    {loading ? (
                      <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      'Sign In'
                    )}
                  </button>

                  {role === 'student' && (
                    <div className="text-center mt-2">
                      <span className="text-xs text-slate-500 font-semibold">New Student? </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsRegistering(true);
                          resetForm();
                        }}
                        className="text-xs font-bold text-primary-600 hover:underline"
                      >
                        Register Here
                      </button>
                    </div>
                  )}
                </motion.form>
              ) : (
                /* REGISTRATION FORM */
                <motion.form
                  key="student-register"
                  onSubmit={handleRegisterSubmit}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-4"
                >
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Student Name</label>
                    <div className="relative flex items-center">
                      <UserIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Roll Number</label>
                    <div className="relative flex items-center">
                      <LightningIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                      <input
                        type="text"
                        value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Student Email</label>
                    <div className="relative flex items-center">
                      <MailIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                      <input
                        type="email"
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
                    <div className="relative flex items-center">
                      <LockIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Confirm Password</label>
                    <div className="relative flex items-center">
                      <LockIcon className="absolute left-3.5 text-slate-400 w-5 h-5 pointer-events-none" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 rounded-2xl text-xs uppercase tracking-wider transition-all mt-2"
                  >
                    {loading ? 'Registering...' : 'Register Account'}
                  </button>

                  <div className="text-center mt-2">
                    <span className="text-xs text-slate-500 font-semibold">Already Registered? </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegistering(false);
                        resetForm();
                      }}
                      className="text-xs font-bold text-primary-600 hover:underline"
                    >
                      Login Here
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
