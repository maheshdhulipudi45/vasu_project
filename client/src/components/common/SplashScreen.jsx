import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiShieldCheck } from 'react-icons/hi';

const SplashScreen = ({ onFinish }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 5 seconds total duration: 4.5 seconds visible, 0.5 seconds fade-out
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 4500);

    const finishTimer = setTimeout(() => {
      onFinish();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-primary-950 via-primary-900 to-indigo-950 text-white"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {/* Decorative glowing backdrops */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>

          <motion.div
            className="flex flex-col items-center max-w-lg px-6 text-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            {/* Project Shield/Logo */}
            <motion.div
              className="flex items-center justify-center w-24 h-24 mb-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl shadow-primary-500/20"
              animate={{ rotateY: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
            >
              <HiShieldCheck className="w-14 h-14 text-primary-400" />
            </motion.div>

            {/* BVC College Electrical Issue Management System */}
            <motion.h1
              className="text-3xl md:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-100 to-primary-300"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              BVC College Electrical Issue Management System
            </motion.h1>

            <motion.p
              className="mt-3 text-sm md:text-base text-primary-200/80 font-medium tracking-wide uppercase"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              Academic Year 2026 Project
            </motion.p>

            {/* Loading Indicator */}
            <div className="mt-12 flex flex-col items-center">
              <motion.div
                className="w-16 h-1 bg-white/10 rounded-full overflow-hidden"
                initial={{ width: 0 }}
                animate={{ width: 128 }}
                transition={{ delay: 0.8, duration: 3, ease: 'easeInOut' }}
              >
                <div className="h-full bg-gradient-to-r from-primary-400 to-blue-500 animate-pulse w-full"></div>
              </motion.div>
              
              <motion.span
                className="mt-3 text-xs text-primary-300/60 font-medium animate-pulse"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                Initializing Portal...
              </motion.span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
