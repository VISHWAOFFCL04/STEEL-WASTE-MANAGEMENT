import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTerminal, FaCircle, FaInfoCircle, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const HeroControlCenter = () => {
  // Simulated console logs database
  const logPool = [
    { type: 'sys', text: '[SYSTEM] Telemetry link established on 127.0.0.1:8000.' },
    { type: 'db', text: '[DATABASE] Handshake active. Schema matches steelwise_db.' },
    { type: 'sensor', text: '[SENSORS] Scrap Sensor-2 telemetry: 12.8T.' },
    { type: 'ml', text: '[AI-REGRESSOR] Waste yield predicted: 32.4T (Conf. 98.4%).' },
    { type: 'ml', text: '[ML-LDA] Classifier segregated Slag ➔ REUSE (96.8%).' },
    { type: 'opt', text: '[OPTIMIZER] Routing complete: Recycled steel yield +8.5%.' },
    { type: 'env', text: '[CARBON-CREDIT] Saving logged: 24.5 kg CO₂ equivalents.' },
    { type: 'sensor', text: '[SENSORS] Coolant temp nominal: 42°C.' },
    { type: 'sys', text: '[SYS] Running background calibration cycle...' },
    { type: 'ml', text: '[ML-LDA] Classified hazardous dust ➔ DISPOSAL manifest logged.' },
  ];

  const [logs, setLogs] = useState([
    { type: 'sys', text: '[SYSTEM] Initializing SteelWise-AI inference engines...' },
    { type: 'db', text: '[DATABASE] Connecting to MySQL root database...' },
    { type: 'sys', text: '[SYSTEM] Verification checklist loaded.' }
  ]);

  // Rotate through log entries dynamically
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setLogs((prev) => {
        const nextLogs = [...prev, logPool[index]];
        if (nextLogs.length > 5) {
          nextLogs.shift();
        }
        return nextLogs;
      });
      index = (index + 1) % logPool.length;
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Custom SVG Waveform Paths for live animation morphing
  const wave1 = "M 10,50 Q 80,10 150,50 T 290,50 T 430,50 T 570,50 T 700,50";
  const wave2 = "M 10,50 Q 80,90 150,50 T 290,50 T 430,20 T 570,80 T 700,50";
  const wave3 = "M 10,50 Q 80,30 150,50 T 290,20 T 430,80 T 570,30 T 700,50";

  return (
    <div className="w-full h-[520px] lg:h-[580px] flex flex-col justify-between p-6 bg-gradient-to-br from-[#0c1221] to-[#121c32] rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden group">
      
      {/* Laser Scanning Grid Lines in background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.02)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
      <div 
        className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-transparent via-industry-primary/10 to-transparent pointer-events-none"
        style={{ width: '15%' }}
        animate={{ left: ['-15%', '115%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Header bar of Dashboard */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center space-x-2">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </div>
          <span className="text-xs font-mono font-bold tracking-wider text-white">LIVE ENGINE TELEMETRY</span>
        </div>
        <div className="flex space-x-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
          <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
          <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
        </div>
      </div>

      {/* Grid of Dashboard Panels */}
      <div className="grid grid-cols-3 gap-4 my-4 flex-1">
        
        {/* Panel 1: Main Circular Guage (Left) */}
        <div className="col-span-1 glass-card p-4 rounded-xl flex flex-col items-center justify-center relative overflow-hidden">
          <span className="text-[9px] font-mono text-industry-muted uppercase tracking-wider mb-2">Efficiency Index</span>
          
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <defs>
                <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
                </filter>
              </defs>
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke="rgba(255,255,255,0.03)" 
                strokeWidth="8" 
                fill="transparent" 
              />
              <motion.circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke="#3b82f6" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray="251.2"
                initial={{ strokeDashoffset: 251.2 }}
                animate={{ strokeDashoffset: 251.2 - (251.2 * 94.2) / 100 }}
                transition={{ duration: 2, ease: "easeOut" }}
                strokeLinecap="round"
                filter="url(#glow-blue)"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-lg font-mono font-extrabold text-white">94.2</span>
              <span className="text-[8px] font-mono text-industry-success">OPTIMIZED</span>
            </div>
          </div>
        </div>

        {/* Panel 2: Live Sensor Metrics (Right 2 cols) */}
        <div className="col-span-2 grid grid-cols-2 gap-3">
          {[
            { label: 'Furnace Temp', val: '1580°C', color: 'text-amber-500', status: 'Optimal' },
            { label: 'Scrap Feed Weight', val: '12.8T', color: 'text-blue-400', status: 'Stable' },
            { label: 'Recycling Loop Load', val: '88%', color: 'text-emerald-400', status: 'Active' },
            { label: 'CPU Engine Latency', val: '12ms', color: 'text-indigo-400', status: 'Excellent' },
          ].map((stat, idx) => (
            <div key={idx} className="glass-card p-3 rounded-xl border border-white/5 flex flex-col justify-between">
              <span className="text-[9px] font-mono text-industry-muted uppercase tracking-wider">{stat.label}</span>
              <span className={`text-base font-mono font-bold ${stat.color} block mt-1`}>{stat.val}</span>
              <div className="flex items-center space-x-1 mt-1">
                <FaCircle className="text-[6px] text-emerald-500" />
                <span className="text-[8px] font-mono text-white/40 uppercase">{stat.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle row: Live Telemetry Signal Wave */}
      <div className="glass-card h-28 rounded-xl p-3 border border-white/5 relative overflow-hidden flex flex-col justify-between">
        <div className="flex justify-between items-center text-[9px] font-mono tracking-wider text-industry-muted">
          <span>AI PREDICTIVE SIGNALS FEED</span>
          <span className="text-industry-primary">FREQ: 154Hz</span>
        </div>
        
        {/* SVG Animated Wave */}
        <div className="w-full h-16 relative overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 700 100" preserveAspectRatio="none">
            <motion.path
              d={wave1}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              animate={{ d: [wave1, wave2, wave3, wave1] }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.path
              d={wave2}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.5"
              opacity="0.5"
              animate={{ d: [wave3, wave1, wave2, wave3] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </svg>
        </div>
      </div>

      {/* Bottom Panel: Interactive Terminal Logs Console */}
      <div className="h-44 glass-card bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-xs flex flex-col justify-between shadow-inner">
        <div className="flex justify-between items-center text-[10px] text-white/40 border-b border-white/5 pb-2 mb-2">
          <span className="flex items-center space-x-2">
            <FaTerminal className="text-industry-secondary" />
            <span className="font-bold text-white/60">STEELWISE INFRASTRUCTURE LOGS</span>
          </span>
          <span className="text-[8px]">CMD TERMINAL READY</span>
        </div>
        
        <div className="flex-1 overflow-hidden space-y-1.5 text-[11px] leading-relaxed">
          <AnimatePresence initial={false}>
            {logs.map((log, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10, y: 5 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="flex items-start space-x-2 text-industry-muted"
              >
                <span className="text-[10px] text-white/20 select-none">❯</span>
                <span className={`
                  ${log.type === 'ml' ? 'text-industry-secondary font-semibold' : ''}
                  ${log.type === 'opt' ? 'text-industry-success font-semibold' : ''}
                  ${log.type === 'db' ? 'text-indigo-300' : ''}
                  ${log.type === 'sensor' ? 'text-orange-300' : ''}
                `}>
                  {log.text}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default HeroControlCenter;
