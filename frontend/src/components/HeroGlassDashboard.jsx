import React from 'react';
import { motion } from 'framer-motion';
import { FaCircle, FaInfoCircle, FaChartBar, FaGlobe, FaChevronRight } from 'react-icons/fa';

const HeroGlassDashboard = () => {
  return (
    <div className="relative w-full h-[450px] lg:h-[500px] flex items-center justify-center overflow-visible select-none">
      
      {/* 1. Ambient Glow Backdrops */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-industry-primary/10 blur-[80px] -top-10 -left-10 pointer-events-none" />
      <div className="absolute w-[250px] h-[250px] rounded-full bg-industry-success/10 blur-[60px] -bottom-10 -right-10 pointer-events-none" />

      {/* 2. Main Glassmorphic Dashboard Window */}
      <motion.div
        className="w-[90%] max-w-[420px] h-[330px] rounded-2xl glass-card border border-white/10 p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Frame Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
            <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
            <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
          </div>
          <span className="text-[10px] font-mono tracking-widest text-industry-muted uppercase">Inference Monitor</span>
          <span className="px-2 py-0.5 rounded-full bg-industry-primary/15 text-[8px] font-mono font-bold text-industry-secondary border border-industry-primary/20">
            SYSTEM ACTIVE
          </span>
        </div>

        {/* Content Body */}
        <div className="my-auto py-2 space-y-4">
          
          {/* Top section: Radial Graph & Quick Parameters */}
          <div className="grid grid-cols-5 gap-4 items-center">
            
            {/* Left: Circular progress ring (2 cols) */}
            <div className="col-span-2 flex flex-col items-center">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="rgba(255,255,255,0.03)" 
                    strokeWidth="7" 
                    fill="transparent" 
                  />
                  <motion.circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="#10b981" 
                    strokeWidth="7" 
                    fill="transparent" 
                    strokeDasharray="251.2"
                    initial={{ strokeDashoffset: 251.2 }}
                    animate={{ strokeDashoffset: 251.2 - (251.2 * 91) / 100 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-base font-mono font-extrabold text-white">91%</span>
                  <span className="text-[7px] font-mono text-industry-muted">RECOVERY</span>
                </div>
              </div>
            </div>

            {/* Right: Quick Stats items (3 cols) */}
            <div className="col-span-3 space-y-2">
              <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                <span className="text-[8px] font-mono text-industry-muted block uppercase tracking-wider">LDA Conf</span>
                <span className="text-xs font-mono font-bold text-white">98% Segregation</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                <span className="text-[8px] font-mono text-industry-muted block uppercase tracking-wider">Carbon Savings</span>
                <span className="text-xs font-mono font-bold text-industry-secondary">35% CO₂ Reduced</span>
              </div>
            </div>

          </div>

          {/* Simple Animated Line Chart (Simulated) */}
          <div className="h-14 w-full bg-white/5 rounded-lg border border-white/5 p-2 flex flex-col justify-between overflow-hidden">
            <span className="text-[8px] font-mono text-industry-muted uppercase tracking-wider">Weekly Yield Trend</span>
            <div className="w-full h-8 relative mt-1">
              <svg className="w-full h-full" viewBox="0 0 300 50" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                {/* Area Fill */}
                <motion.path
                  d="M 0,45 Q 30,10 60,35 T 120,25 T 180,40 T 240,15 L 300,10 L 300,50 L 0,50 Z"
                  fill="url(#chartGradient)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1 }}
                />
                {/* Chart Line */}
                <motion.path
                  d="M 0,45 Q 30,10 60,35 T 120,25 T 180,40 T 240,15 L 300,10"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, ease: "easeOut" }}
                />
                {/* Interactive tracker dot */}
                <motion.circle
                  cx="300"
                  cy="10"
                  r="3.5"
                  fill="#60a5fa"
                  stroke="#0b0f19"
                  strokeWidth="1.5"
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </svg>
            </div>
          </div>

        </div>

        {/* Console status footer */}
        <div className="bg-industry-primary/5 border border-industry-primary/10 p-2 rounded-lg text-center text-[10px] text-industry-secondary font-semibold font-mono tracking-wide">
          Optimization Node: ACTIVE (Safe Output Mode)
        </div>
      </motion.div>

      {/* 3. Floating Overlapping Widgets */}
      {/* Widget A: Top Right Offset */}
      <motion.div
        className="absolute top-10 right-0 z-20 glass-card px-3 py-2.5 rounded-xl shadow-lg border border-white/10 flex items-center space-x-2.5 w-40 hover:border-industry-primary/30 transition-colors"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      >
        <div className="w-2 h-2 rounded-full bg-industry-primary animate-pulse" />
        <div>
          <span className="text-[8px] font-mono text-industry-muted block uppercase">Predictive Acc</span>
          <span className="text-xs font-bold text-white font-mono">98.4% Confidence</span>
        </div>
      </motion.div>

      {/* Widget B: Bottom Left Offset */}
      <motion.div
        className="absolute bottom-12 left-0 z-20 glass-card px-3.5 py-2.5 rounded-xl shadow-lg border border-white/10 flex items-center space-x-2.5 w-36 hover:border-industry-success/30 transition-colors"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        <div className="w-2 h-2 rounded-full bg-industry-success animate-pulse" />
        <div>
          <span className="text-[8px] font-mono text-industry-muted block uppercase">Yield Increase</span>
          <span className="text-xs font-bold text-white font-mono">+8.5% Growth</span>
        </div>
      </motion.div>

      {/* Widget C: Small ESG Score Badge (Top Left Overlay) */}
      <motion.div
        className="absolute top-28 left-[-16px] z-20 glass-card px-2.5 py-1.5 rounded-lg shadow-md border border-white/10 flex items-center space-x-2"
        animate={{ x: [0, 4, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-[9px] font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">AA+</span>
        <span className="text-[8px] font-mono text-industry-muted uppercase">ESG Rating</span>
      </motion.div>

    </div>
  );
};

export default HeroGlassDashboard;
