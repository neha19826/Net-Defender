import React, { useState, useEffect } from 'react';
import { Fingerprint, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const FingerprintIntro = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('INITIALIZING BIOMETRIC SCANNER...');

  useEffect(() => {
    // Progress bar fill over 6 seconds (6000ms)
    const startTime = Date.now();
    const duration = 6000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 25) {
        setStatusText('ANALYZING FINGERPRINT RIDGE PATTERNS...');
      } else if (pct < 55) {
        setStatusText('DECRYPTING CLASSIFIED OPERATOR DOSSIER...');
      } else if (pct < 85) {
        setStatusText('VERIFYING NIDS KERNEL INTEGRITY...');
      } else {
        setStatusText('BIOMETRIC CLEARANCE CONFIRMED. ACCESS GRANTED.');
      }

      if (elapsed >= duration) {
        clearInterval(interval);
        setTimeout(() => {
          onComplete();
        }, 300);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 z-50 bg-[#050505] text-gray-200 flex flex-col items-center justify-center p-6 select-none overflow-hidden"
      style={{
        backgroundImage: "linear-gradient(rgba(5, 5, 5, 0.85), rgba(5, 5, 5, 0.85)), url('/background.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Red Ambient Background Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accentPrimary/15 rounded-full blur-[140px] pointer-events-none animate-pulse" />

      {/* Classified Watermark */}
      <div className="absolute top-8 left-8 border border-accentPrimary/30 px-3 py-1 text-[10px] font-mono text-accentPrimary tracking-widest uppercase">
        TOP SECRET // LEVEL 5 CLEARANCE
      </div>

      {/* Main Fingerprint Scanner Panel */}
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="glass-panel classified-stamp p-10 md:p-14 rounded-2xl border border-accentPrimary/50 shadow-[0_0_50px_rgba(255,0,0,0.2)] max-w-lg w-full flex flex-col items-center relative overflow-hidden bg-black/90 backdrop-blur-2xl"
      >
        {/* Top Header */}
        <div className="flex items-center gap-2 mb-8 text-accentPrimary font-mono text-xs uppercase tracking-widest">
          <Lock size={14} className="animate-pulse" />
          <span>BIOMETRIC VERIFICATION (6S INTRO)</span>
        </div>

        {/* Central Fingerprint Scanner Container */}
        <div className="relative mb-8 p-6 rounded-full border border-accentPrimary/40 bg-black/60 shadow-[inset_0_0_30px_rgba(255,0,0,0.2)]">
          {/* Pulsing Outer Rings */}
          <div className="absolute inset-0 rounded-full border border-accentPrimary/20 animate-ping opacity-40 pointer-events-none" />
          
          <Fingerprint size={96} className="text-accentPrimary opacity-90 drop-shadow-[0_0_15px_rgba(255,0,0,0.8)]" />

          {/* Laser Scanning Line moving up and down */}
          <motion.div 
            animate={{ top: ['10%', '90%', '10%'] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="absolute left-2 right-2 h-1 bg-accentPrimary shadow-[0_0_15px_#ff0000] rounded-full z-10"
          />
        </div>

        {/* Status Text */}
        <div className="h-10 text-center flex flex-col justify-center mb-6">
          <motion.p 
            key={statusText}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-xs text-gray-300 uppercase tracking-widest font-bold"
          >
            {statusText}
          </motion.p>
        </div>

        {/* Progress Bar & Percentage */}
        <div className="w-full space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
            <span>SCANNING RIDGE DATA</span>
            <span className="text-accentPrimary font-bold">{progress}%</span>
          </div>
          <div className="w-full h-2 bg-black/80 rounded-full overflow-hidden border border-gray-800 p-0.5">
            <div 
              className="h-full bg-accentPrimary rounded-full shadow-[0_0_12px_rgba(255,0,0,0.8)] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-4 border-t border-gray-800/80 w-full flex justify-between items-center text-[9px] font-mono text-gray-600">
          <span>SECURE_ID: NIDS-7790X</span>
          <button 
            onClick={onComplete}
            className="hover:text-accentPrimary transition-colors uppercase underline tracking-wider cursor-pointer"
          >
            Skip Intro →
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default FingerprintIntro;
