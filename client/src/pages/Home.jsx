import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiShieldCheck, 
  HiChevronRight, 
  HiMenu, 
  HiX,
  HiMail,
  HiPhone,
  HiLocationMarker,
  HiOutlineLightningBolt as LightningIcon,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineChevronDown,
  HiCalendar,
  HiOutlineFire
} from 'react-icons/hi';
import { complaintAPI, announcementAPI } from '../services/api';

const Home = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  
  // Real-time Database stats & feed states
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalComplaints: 0,
    pendingComplaints: 0,
    resolvedComplaints: 0,
    todayComplaints: 0
  });
  const [liveFeed, setLiveFeed] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingFeed, setLoadingFeed] = useState(true);

  // Mouse Parallax coordinates
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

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

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);

    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 30,
        y: (e.clientY / window.innerHeight - 0.5) * 30
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Fetch Database dynamic statistics & live complaint feeds
    const fetchLiveStatsAndFeed = async () => {
      try {
        const statsRes = await complaintAPI.getPublicStats();
        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }
      } catch (err) {
        console.error('Failed to fetch public stats:', err);
      } finally {
        setLoadingStats(false);
      }

      try {
        const feedRes = await complaintAPI.getPublicFeed();
        if (feedRes.data.success) {
          setLiveFeed(feedRes.data.feed);
        }
      } catch (err) {
        console.error('Failed to fetch public live feed:', err);
      } finally {
        setLoadingFeed(false);
      }
    };

    const fetchAnnouncements = async () => {
      try {
        const res = await announcementAPI.getAll();
        if (res.data.success) {
          setAnnouncements(res.data.announcements.slice(0, 3));
        }
      } catch (err) {
        setAnnouncements([
          {
            _id: '1',
            title: 'Campus Transformer Inspection Scheduled',
            description: 'The electrical maintenance team will audit main stabilizers and generators in blocks A & B this Saturday.',
            creatorName: 'Electrical Maintenance',
            createdAt: new Date().toISOString()
          }
        ]);
      }
    };

    fetchLiveStatsAndFeed();
    fetchAnnouncements();

    // Poll for real-time stats and feed every 8 seconds
    const interval = setInterval(fetchLiveStatsAndFeed, 8000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(interval);
    };
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Submitted': return 'bg-amber-50 text-amber-700 border border-amber-250 border-amber-200';
      case 'Under Review': return 'bg-purple-50 text-purple-700 border border-purple-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'Resolved': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Closed': return 'bg-slate-100 text-slate-600 border border-slate-200';
      default: return 'bg-slate-50 text-slate-600';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 font-sans selection:bg-primary-500 selection:text-white overflow-x-hidden">
      
      {/* 1. Dynamic Sticky Navigation Bar */}
      <nav className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        scrolled ? 'glass-nav py-3.5 shadow-lg border-b border-slate-200/50' : 'bg-transparent py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('home')}>
            <HiShieldCheck className={`w-8 h-8 ${scrolled ? 'text-primary-600' : 'text-primary-400'}`} />
            <span className={`text-xl font-bold tracking-tight ${scrolled ? 'bg-gradient-to-r from-primary-800 to-primary-600 bg-clip-text text-transparent' : 'text-white'}`}>
              BVC EIMS
            </span>
          </div>

          {/* Navigation Links */}
          <div className={`hidden md:flex items-center gap-8 font-semibold text-sm transition-colors ${
            scrolled ? 'text-slate-600' : 'text-slate-200/90'
          }`}>
            <button onClick={() => scrollToSection('home')} className="hover:text-primary-500 transition-colors">Home</button>
            <button onClick={() => scrollToSection('about')} className="hover:text-primary-500 transition-colors">About</button>
            <button onClick={() => scrollToSection('features')} className="hover:text-primary-500 transition-colors">Features</button>
            <button onClick={() => scrollToSection('process')} className="hover:text-primary-500 transition-colors">Process</button>
            <button onClick={() => scrollToSection('live-feed')} className="hover:text-primary-500 transition-colors">Live Feed</button>
            <button onClick={() => scrollToSection('contact')} className="hover:text-primary-500 transition-colors">Contact</button>
          </div>

          {/* Unified Login Button */}
          <div className="hidden md:flex items-center gap-3">
            <button 
              onClick={() => navigate('/login')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-primary-500/10 hover:shadow-primary-500/25 transition-all"
            >
              Login
            </button>
          </div>

          {/* Mobile toggle */}
          <button 
            className={`md:hidden focus:outline-none ${scrolled ? 'text-slate-800' : 'text-white'}`} 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <motion.div 
            className="md:hidden glass-nav absolute top-full left-0 w-full p-6 shadow-2xl border-t border-slate-100 flex flex-col gap-4 bg-white/95"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <button onClick={() => scrollToSection('home')} className="text-left font-bold text-slate-700 py-1">Home</button>
            <button onClick={() => scrollToSection('about')} className="text-left font-bold text-slate-700 py-1">About</button>
            <button onClick={() => scrollToSection('features')} className="text-left font-bold text-slate-700 py-1">Features</button>
            <button onClick={() => scrollToSection('process')} className="text-left font-bold text-slate-700 py-1">How it Works</button>
            <button onClick={() => scrollToSection('live-feed')} className="text-left font-bold text-slate-700 py-1">Live Feed</button>
            <button onClick={() => scrollToSection('contact')} className="text-left font-bold text-slate-700 py-1">Contact</button>
            <hr className="border-slate-200 my-2" />
            <button 
              onClick={() => navigate('/login')}
              className="w-full text-center bg-primary-600 text-white py-2.5 rounded-xl font-bold text-xs uppercase"
            >
              Login
            </button>
          </motion.div>
        )}
      </nav>

      {/* 2. Redesigned spacious Hero Section with Parallax Background */}
      <section id="home" className="min-h-screen relative flex items-center justify-center pt-20 overflow-hidden bg-slate-900">
        <motion.div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url('/bvc_campus.png')`,
            x: mousePos.x * 0.4,
            y: mousePos.y * 0.4,
            scale: 1.05
          }}
          transition={{ type: 'spring', damping: 30 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-900/30" />

        {/* Animated glowing backdrop circles */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-primary-500/10 rounded-full filter blur-3xl opacity-60 animate-pulse-slow"></div>

        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-primary-500/20 border border-primary-500/30 px-4 py-1.5 rounded-full text-xs font-bold text-primary-300 mb-6 backdrop-blur-md"
          >
            <LightningIcon className="w-4 h-4 text-yellow-400 animate-bounce" />
            BVC College Electrical Redressal
          </motion.div>

          <motion.h1 
            className="text-4xl sm:text-6xl font-extrabold text-white leading-tight tracking-tight max-w-3xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            BVC College Electrical <br />
            <span className="bg-gradient-to-r from-primary-400 via-sky-300 to-sky-400 bg-clip-text text-transparent">
              Issue Management System
            </span>
          </motion.h1>

          <motion.p 
            className="mt-6 text-slate-300 leading-relaxed text-sm max-w-xl font-semibold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            A modern digital platform for reporting, tracking, and resolving electrical issues efficiently across the BVC College campus.
          </motion.p>

          <motion.div 
            className="mt-10 flex gap-4"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            <button 
              onClick={() => navigate('/login')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-2xl font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-primary-500/25 transition-all hover:-translate-y-0.5 duration-200"
            >
              Report an Issue
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-8 py-4 rounded-2xl font-extrabold text-xs uppercase tracking-wider backdrop-blur-sm transition-all hover:-translate-y-0.5 duration-200"
            >
              Login
            </button>
          </motion.div>
        </div>

        {/* Scroll indicator down */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-1.5 text-white/50 animate-bounce cursor-pointer" onClick={() => scrollToSection('live-stats')}>
          <span className="text-[9px] uppercase font-bold tracking-wider">Scroll Down</span>
          <HiOutlineChevronDown className="w-5 h-5" />
        </div>
      </section>

      {/* 3. Live real-time statistics Section */}
      <section id="live-stats" className="py-20 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary-500/5 rounded-full filter blur-3xl opacity-50"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold text-primary-400 uppercase tracking-wider">Dynamic Activity Monitors</span>
            <h3 className="text-xl font-extrabold text-white mt-1">Real-Time College Metrics</h3>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { label: 'Registered Students', value: stats.totalStudents, color: 'text-primary-400' },
              { label: 'Total Reported Issues', value: stats.totalComplaints, color: 'text-amber-400' },
              { label: 'Pending Issues', value: stats.pendingComplaints, color: 'text-purple-400' },
              { label: 'Resolved Issues', value: stats.resolvedComplaints, color: 'text-emerald-400' },
              { label: 'Reported Today', value: stats.todayComplaints, color: 'text-red-400', glow: true }
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-5 rounded-3xl backdrop-blur-md flex flex-col justify-center items-center shadow-lg hover:border-white/20 transition-all duration-300">
                <div className={`text-2xl md:text-3xl font-extrabold ${stat.color} ${stat.glow ? 'animate-pulse' : ''}`}>
                  {loadingStats ? (
                    <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    stat.value
                  )}
                </div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-3 leading-none">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Live Complaint Feed Section */}
      <section id="live-feed" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 bg-red-100/60 border border-red-200 px-3 py-1 rounded-full text-[10px] font-bold text-red-700 mb-3 animate-pulse">
              <HiOutlineFire className="w-4 h-4 text-red-500" /> LIVE MONITOR
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Recent Electrical Feed</h2>
            <p className="mt-2 text-slate-600 text-xs font-semibold uppercase tracking-wider">Latest 10 electrical issues reported on campus. Student identities remain hidden.</p>
          </div>

          {loadingFeed ? (
            <div className="flex justify-center items-center py-20 bg-white rounded-3xl border border-slate-200/60 max-w-4xl mx-auto">
              <span className="h-6 w-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : liveFeed.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/60 p-12 text-center max-w-4xl mx-auto flex flex-col items-center">
              <LightningIcon className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-slate-400 text-xs font-bold">No complaints reported on BVC EIMS database.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              <AnimatePresence>
                {liveFeed.map((comp) => (
                  <motion.div 
                    key={comp._id} 
                    className="bg-white rounded-3xl border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -6 }}
                  >
                    <div>
                      <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 mb-3">
                        <span className="text-[10px] font-extrabold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">{comp.complaintId}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getStatusBadgeClass(comp.status)}`}>
                          {comp.status}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-800 text-xs leading-snug">{getCategoryLabel(comp.category)}</h4>
                    </div>
                    <div className="mt-6 flex justify-between items-center text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-3">
                      <span>Priority: <strong className="text-slate-750 text-slate-700">{comp.priority}</strong></span>
                      <span className="flex items-center gap-1"><HiCalendar className="w-3.5 h-3.5" /> {new Date(comp.createdAt).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">BVC Maintenance</div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Systematic Redressal</h2>
              <p className="mt-6 text-slate-600 leading-relaxed text-sm">
                Built specifically to monitor, prioritize, and manage electrical breakdowns across all college branches. From class projector spark issues to major power transformer checkups, EIMS routes logs directly to staff electricians to maximize academic stability and reduce classroom interruptions.
              </p>
              
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="border border-slate-100 p-5 rounded-2xl bg-slate-50/50">
                  <h4 className="font-extrabold text-slate-800 text-sm">⚡ Real-time Logs</h4>
                  <p className="text-xs text-slate-500 mt-1">MongoDB-backed live statistics ensure real-time reporting counts.</p>
                </div>
                <div className="border border-slate-100 p-5 rounded-2xl bg-slate-50/50">
                  <h4 className="font-extrabold text-slate-800 text-sm">🔒 Fully Anonymous</h4>
                  <p className="text-xs text-slate-500 mt-1">Student details are strictly masked from admin screens to prevent bias.</p>
                </div>
              </div>
            </div>

            <div className="relative flex justify-center">
              <div className="absolute w-[80%] h-[80%] bg-primary-100/50 rounded-full filter blur-3xl opacity-40"></div>
              <div className="glass-card p-6 md:p-8 rounded-3xl shadow-xl border border-slate-200/80 max-w-sm w-full relative z-10">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3">
                  <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full uppercase">Lab AC Fault</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Identity Protected</span>
                </div>
                <h4 className="font-bold text-slate-800 text-xs">AC sparks on startup</h4>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  "Sparks fly from the AC circuit breaker box in Lab 3 when turned on."
                </p>
                <div className="mt-4 bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between text-[10px] text-slate-500 font-bold">
                  <span>Assigned: <strong>Supervisor</strong></span>
                  <span className="text-primary-600">👍 15 Upvotes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">Highlights</div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Platform Capabilities</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <LightningIcon className="w-7 h-7 text-primary-600" />,
                title: 'Duplicate Prevention',
                desc: 'Lexical analysis detects highly similar complaints in the same categories and asks students to vote/upvote instead.'
              },
              {
                icon: <HiOutlineClock className="w-7 h-7 text-primary-600" />,
                title: '7-Day Cron Escalation',
                desc: 'Unresolved issues automatically escalate to the Principal’s audit console if left idle by staff admins.'
              },
              {
                icon: <HiOutlineCheckCircle className="w-7 h-7 text-primary-600" />,
                title: 'Interactive Timeline',
                desc: 'Chronological tracking ledger records status shifts and technical staff remarks transparently.'
              }
            ].map((feat, i) => (
              <motion.div 
                key={i} 
                className="bg-white p-8 rounded-3xl border border-slate-200/50 shadow-sm flex flex-col hover:border-primary-100"
                whileHover={{ y: -8 }}
              >
                <div className="bg-primary-550 bg-primary-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
                  {feat.icon}
                </div>
                <h3 className="font-extrabold text-slate-800 text-sm mb-2">{feat.title}</h3>
                <p className="text-slate-600 text-xs leading-relaxed font-semibold">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">Workflow</div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How it Works</h2>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-8 max-w-4xl mx-auto">
            {[
              { step: '01', title: 'Student', desc: 'Identifies faulty appliance' },
              { step: '02', title: 'Submit Issue', desc: 'Registers the complaint' },
              { step: '03', title: 'Admin Reviews', desc: 'Appoints electrician' },
              { step: '04', title: 'Assigned', desc: 'Technician resolves' },
              { step: '05', title: 'Fixed', desc: 'Verify completion status' },
              { step: '06', title: 'Closed', desc: 'Archived issue' }
            ].map((proc, i) => (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center text-center max-w-[120px]">
                  <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center font-extrabold text-sm shadow-md">
                    {proc.step}
                  </div>
                  <h4 className="font-bold text-slate-800 text-xs mt-3">{proc.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold">{proc.desc}</p>
                </div>
                {i < 5 && (
                  <div className="hidden md:block flex-1 h-0.5 bg-slate-100 relative -top-7"></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements previews */}
      <section id="announcements" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">Bulletin</div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Active Notices</h2>
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="mt-4 md:mt-0 flex items-center gap-1 text-primary-600 font-bold text-xs uppercase tracking-wider hover:underline"
            >
              View Notice Board <HiChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {announcements.map((ann) => (
              <div key={ann._id} className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm mb-2">{ann.title}</h3>
                  <p className="text-slate-650 text-slate-600 text-xs leading-relaxed">{ann.description}</p>
                </div>
                <div className="mt-6 flex justify-between items-center text-[10px] text-slate-450 font-bold pt-3 border-t border-slate-100">
                  <span>Author: <strong>{ann.creatorName}</strong></span>
                  <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12">
          <div>
            <div className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">Helpline</div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Reach Out</h2>
            <p className="mt-4 text-slate-600 leading-relaxed text-sm">Contact the campus cell supervisor for credentials or portal errors.</p>
            <div className="mt-8 flex flex-col gap-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600"><HiMail className="w-5.5 h-5.5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Email Support</h4>
                  <p className="text-slate-600 text-xs mt-0.5">electrical-cell@bvc.in</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600"><HiPhone className="w-5.5 h-5.5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Call Helpline</h4>
                  <p className="text-slate-600 text-xs mt-0.5">+91 98485 76543</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600"><HiLocationMarker className="w-5.5 h-5.5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Office Location</h4>
                  <p className="text-slate-600 text-xs mt-0.5">Block C, Ground Floor, Room 10</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-200/50 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Campus Map</h3>
            <div className="w-full h-48 bg-slate-200 rounded-2xl overflow-hidden flex flex-col justify-center items-center text-center p-6 relative">
              <HiLocationMarker className="w-8 h-8 text-primary-600 mb-2 animate-bounce" />
              <h4 className="font-bold text-slate-850 text-slate-800 text-xs">BVC Engineering College</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Odalarevu, Andhra Pradesh</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 border-t border-slate-850">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <HiShieldCheck className="w-6 h-6 text-primary-400" />
              <span className="text-lg font-bold">BVC EIMS</span>
            </div>
            <p className="mt-4 text-slate-400 text-xs leading-relaxed max-w-sm">
              BVC College Electrical Issue Management System. Ensuring stable power distribution across classes.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-xs mb-4 uppercase tracking-wider text-slate-350 text-slate-300">Sections</h4>
            <div className="flex flex-col gap-2 text-slate-450 text-slate-400 text-xs">
              <button onClick={() => scrollToSection('home')} className="hover:text-white text-left transition-colors">Home Portal</button>
              <button onClick={() => scrollToSection('about')} className="hover:text-white text-left transition-colors">About System</button>
              <button onClick={() => scrollToSection('features')} className="hover:text-white text-left transition-colors">Highlights</button>
              <button onClick={() => scrollToSection('process')} className="hover:text-white text-left transition-colors">Workflow</button>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-xs mb-4 uppercase tracking-wider text-slate-350 text-slate-300">Access Portal</h4>
            <div className="flex flex-col gap-2 text-slate-450 text-slate-400 text-xs">
              <button onClick={() => navigate('/login')} className="hover:text-white text-left transition-colors text-primary-400 font-bold">Student Register</button>
              <button onClick={() => navigate('/login')} className="hover:text-white text-left transition-colors">Staff Login</button>
              <button onClick={() => navigate('/login')} className="hover:text-white text-left transition-colors">Principal Login</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 border-t border-slate-800/80 mt-10 pt-6 text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
          <p>© 2026 BVC College Electrical Issue Management System. Odalarevu. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
