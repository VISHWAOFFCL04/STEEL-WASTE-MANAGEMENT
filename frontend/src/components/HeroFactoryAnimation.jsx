import React from 'react';
import { motion } from 'framer-motion';
import { FaDatabase, FaMicrochip, FaFilter, FaArrowRight, FaSync } from 'react-icons/fa';

const HeroFactoryAnimation = () => {
  // Spark particle generation data
  const sparks = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    delay: i * 0.4,
    x: [180, 180 + (Math.random() - 0.5) * 80],
    y: [260, 260 - Math.random() * 120],
  }));

  // Smoke particle generation data
  const smokeParticles = Array.from({ length: 5 }, (_, i) => ({
    id: i,
    delay: i * 0.8,
  }));

  // Neural network nodes data for backdrop
  const networkNodes = [
    { cx: 80, cy: 90, r: 4 },
    { cx: 160, cy: 60, r: 3 },
    { cx: 300, cy: 50, r: 5 },
    { cx: 480, cy: 110, r: 4 },
    { cx: 440, cy: 220, r: 3 },
    { cx: 380, cy: 130, r: 4 },
    { cx: 200, cy: 150, r: 3 },
    { cx: 100, cy: 220, r: 5 },
  ];

  return (
    <div className="relative w-full h-[520px] lg:h-[600px] flex items-center justify-center overflow-visible bg-gradient-to-br from-industry-bg via-[#0d1627] to-industry-bg rounded-3xl border border-white/5 shadow-2xl">
      {/* 1. Neural Network Background */}
      <div className="absolute inset-0 z-0 opacity-40 overflow-hidden pointer-events-none">
        {/* Animated Grid */}
        <div 
          className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:30px_30px]" 
          style={{
            maskImage: 'radial-gradient(ellipse 60% 50% at 50% 50%, #000 70%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 60% 50% at 50% 50%, #000 70%, transparent 100%)'
          }}
        />
        
        <svg className="w-full h-full absolute inset-0">
          {/* Circuit Lines */}
          <motion.path
            d="M 50,150 L 120,150 L 160,110 L 250,110 L 280,140 M 350,80 L 400,80 L 430,110 L 520,110"
            fill="none"
            stroke="url(#circuitGlow)"
            strokeWidth="1.5"
            strokeDasharray="8, 8"
            animate={{ strokeDashoffset: [0, -100] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />
          <motion.path
            d="M 100,300 L 150,300 L 190,340 L 300,340 M 380,380 L 440,380 L 480,340 L 540,340"
            fill="none"
            stroke="url(#circuitGlow)"
            strokeWidth="1.5"
            strokeDasharray="6, 6"
            animate={{ strokeDashoffset: [0, 100] }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          />

          {/* Connected Lines of Neural Net */}
          <line x1="80" y1="90" x2="160" y2="60" stroke="#1e3a8a" strokeWidth="1" strokeDasharray="3,3" />
          <line x1="160" y1="60" x2="300" y2="50" stroke="#1e3a8a" strokeWidth="1" strokeDasharray="3,3" />
          <line x1="300" y1="50" x2="380" y2="130" stroke="#1e3a8a" strokeWidth="1" />
          <line x1="380" y1="130" x2="480" y2="110" stroke="#1e3a8a" strokeWidth="1" />
          <line x1="480" y1="110" x2="440" y2="220" stroke="#1e3a8a" strokeWidth="1" strokeDasharray="4,4" />
          <line x1="380" y1="130" x2="200" y2="150" stroke="#1e3a8a" strokeWidth="1" />
          <line x1="200" y1="150" x2="100" y2="220" stroke="#1e3a8a" strokeWidth="1" />

          {/* Gradients */}
          <defs>
            <linearGradient id="circuitGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1e40af" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.2" />
            </linearGradient>
            <radialGradient id="moltenGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="1" />
              <stop offset="60%" stopColor="#ef4444" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="blueLaser" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="1" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Moving network nodes */}
          {networkNodes.map((node, idx) => (
            <motion.circle
              key={idx}
              cx={node.cx}
              cy={node.cy}
              r={node.r}
              fill="#3b82f6"
              filter="url(#glow)"
              animate={{
                opacity: [0.3, 0.9, 0.3],
                scale: [1, 1.3, 1],
              }}
              transition={{
                duration: 2 + idx,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </svg>
      </div>

      {/* 2. Main Illustration Canvas */}
      <div className="relative w-[90%] h-[85%] z-10 flex flex-col justify-between">
        
        {/* Top visual row: AI Factory & Conveyor belts & Sparks */}
        <div className="relative flex-1 w-full flex items-center justify-between">
          
          {/* AI Steel Factory SVG */}
          <div className="w-[60%] h-full relative flex items-center justify-start">
            <svg 
              viewBox="0 0 400 350" 
              className="w-full h-full max-h-[300px] text-slate-400 drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]"
            >
              {/* Factory Background Shadow Silhouette */}
              <path d="M 30,280 L 30,180 L 80,180 L 110,150 L 170,150 L 170,180 L 250,180 L 250,280 Z" fill="#0d131f" opacity="0.5" />

              {/* Chimneys */}
              <rect x="50" y="80" width="16" height="100" fill="#1e293b" rx="2" />
              <rect x="75" y="60" width="12" height="120" fill="#0f172a" rx="1" />
              
              {/* Chimney Caps */}
              <rect x="48" y="76" width="20" height="6" fill="#3b82f6" rx="1" />
              <rect x="73" y="56" width="16" height="6" fill="#475569" rx="1" />

              {/* Smoke Particles */}
              {smokeParticles.map((smoke) => (
                <motion.circle
                  key={smoke.id}
                  cx="58"
                  cy="70"
                  r={8}
                  fill="#ffffff"
                  opacity={0}
                  animate={{
                    y: [0, -60],
                    x: [0, (Math.random() - 0.5) * 30],
                    scale: [0.5, 1.8],
                    opacity: [0, 0.4, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: smoke.delay,
                    ease: "easeOut",
                  }}
                />
              ))}
              {smokeParticles.map((smoke) => (
                <motion.circle
                  key={`smoke2-${smoke.id}`}
                  cx="81"
                  cy="50"
                  r={6}
                  fill="#94a3b8"
                  opacity={0}
                  animate={{
                    y: [0, -50],
                    x: [0, (Math.random() - 0.5) * 20],
                    scale: [0.6, 1.5],
                    opacity: [0, 0.3, 0],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    delay: smoke.delay + 0.4,
                    ease: "easeOut",
                  }}
                />
              ))}

              {/* Main Factory Structure */}
              <rect x="40" y="160" width="220" height="120" fill="#1e293b" rx="8" />
              {/* Core steel lines on factory wall */}
              <line x1="40" y1="200" x2="260" y2="200" stroke="#334155" strokeWidth="2" />
              <line x1="40" y1="240" x2="260" y2="240" stroke="#334155" strokeWidth="2" />

              {/* Blast Furnace (The big boiling container) */}
              <path d="M 140,280 C 140,160 220,160 220,280 Z" fill="#0f172a" stroke="#475569" strokeWidth="3" />
              <path d="M 155,270 C 155,190 205,190 205,270 Z" fill="#1e293b" />
              
              {/* Molten Glow inside Furnace */}
              <motion.circle
                cx="180"
                cy="260"
                r="30"
                fill="url(#moltenGlow)"
                animate={{
                  r: [28, 35, 28],
                  opacity: [0.8, 1, 0.8],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              {/* Furnace Window/Hatch */}
              <rect x="168" y="240" width="24" height="24" rx="4" fill="#3b82f6" opacity="0.1" stroke="#3b82f6" strokeWidth="1.5" />
              
              {/* Sparks flying out from the melting core */}
              {sparks.map((spark) => (
                <motion.circle
                  key={spark.id}
                  cx="180"
                  cy="260"
                  r={2}
                  fill="#fb923c"
                  opacity={0}
                  animate={{
                    x: spark.x,
                    y: spark.y,
                    opacity: [0, 1, 1, 0],
                    scale: [0.5, 1.2, 0.2],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: spark.delay,
                    ease: "easeOut",
                  }}
                />
              ))}

              {/* Conveyor Belt System */}
              {/* Belt structure */}
              <rect x="250" y="250" width="130" height="12" fill="#0f172a" rx="4" stroke="#475569" strokeWidth="2" />
              <motion.line
                x1="255"
                y1="256"
                x2="375"
                y2="256"
                stroke="#64748b"
                strokeWidth="4"
                strokeDasharray="6, 6"
                animate={{ strokeDashoffset: [0, -12] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
              {/* Conveyor Rollers */}
              <circle cx="260" cy="256" r="4" fill="#334155" />
              <circle cx="320" cy="256" r="4" fill="#334155" />
              <circle cx="370" cy="256" r="4" fill="#334155" />

              {/* Steel Coils moving on conveyor */}
              <motion.g
                animate={{ x: [-30, 90] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                {/* Coil 1 */}
                <g transform="translate(290, 230)">
                  <circle cx="0" cy="5" r="12" fill="none" stroke="#64748b" strokeWidth="3" />
                  <circle cx="0" cy="5" r="8" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="0" cy="5" r="4" fill="none" stroke="#cbd5e1" strokeWidth="1" />
                </g>
              </motion.g>
              <motion.g
                animate={{ x: [-30, 90] }}
                transition={{ duration: 4, repeat: Infinity, delay: 2, ease: "linear" }}
              >
                {/* Coil 2 */}
                <g transform="translate(290, 230)">
                  <circle cx="0" cy="5" r="12" fill="none" stroke="#475569" strokeWidth="3" />
                  <circle cx="0" cy="5" r="8" fill="none" stroke="#64748b" strokeWidth="2" />
                  <circle cx="0" cy="5" r="4" fill="none" stroke="#cbd5e1" strokeWidth="1" />
                </g>
              </motion.g>

              {/* Rotating Gears in Factory */}
              {/* Gear 1 */}
              <motion.g
                transform="translate(110, 210)"
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              >
                <circle cx="0" cy="0" r="16" fill="#334155" stroke="#475569" strokeWidth="2" />
                {/* Teeth */}
                {Array.from({ length: 8 }).map((_, i) => (
                  <rect
                    key={i}
                    x="-4"
                    y="-20"
                    width="8"
                    height="8"
                    fill="#334155"
                    transform={`rotate(${i * 45})`}
                    rx="1"
                  />
                ))}
                <circle cx="0" cy="0" r="6" fill="#1e293b" />
              </motion.g>

              {/* Gear 2 (Interlocking) */}
              <motion.g
                transform="translate(138, 226)"
                animate={{ rotate: -360 }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
              >
                <circle cx="0" cy="0" r="12" fill="#475569" stroke="#64748b" strokeWidth="2" />
                {/* Teeth */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <rect
                    key={i}
                    x="-3"
                    y="-15"
                    width="6"
                    height="6"
                    fill="#475569"
                    transform={`rotate(${i * 60 + 15})`}
                    rx="1"
                  />
                ))}
                <circle cx="0" cy="0" r="4" fill="#1e293b" />
              </motion.g>

              {/* Robotic Arm Animation */}
              <g transform="translate(290, 275)">
                {/* Base platform */}
                <rect x="-20" y="0" width="40" height="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                
                {/* First Arm Segment */}
                <motion.g
                  animate={{ rotate: [-20, 25, -20] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <line x1="0" y1="0" x2="0" y2="-45" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
                  <circle cx="0" cy="0" r="6" fill="#1d4ed8" />
                  
                  {/* Joint 2 */}
                  <g transform="translate(0, -45)">
                    <circle cx="0" cy="0" r="5" fill="#1d4ed8" />
                    
                    {/* Second Arm Segment */}
                    <motion.g
                      animate={{ rotate: [40, -30, 40] }}
                      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <line x1="0" y1="0" x2="35" y2="-20" stroke="#60a5fa" strokeWidth="6" strokeLinecap="round" />
                      <circle cx="35" cy="-20" r="4" fill="#1d4ed8" />
                      
                      {/* Claw/Gripper */}
                      <g transform="translate(35, -20) rotate(-40)">
                        <path d="M-4,-2 L0,-12 L4,-2" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
                        <path d="M-8,-4 L0,-14 L8,-4" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>
            </svg>
          </div>

          {/* AI Data Flow Connection Pipeline (Right Side of SVG Area) */}
          <div className="w-[38%] h-full flex flex-col justify-around py-4 border-l border-white/5 pl-4 bg-slate-950/20 backdrop-blur-sm rounded-r-2xl">
            <h4 className="text-[10px] font-mono tracking-widest text-industry-muted uppercase mb-2 text-center">AI Segregation Pipeline</h4>
            
            <div className="flex flex-col space-y-3">
              {[
                { title: 'Production', icon: <FaDatabase />, color: 'from-blue-600 to-blue-500' },
                { title: 'AI Analysis', icon: <FaMicrochip />, color: 'from-blue-500 to-indigo-500' },
                { title: 'Classification', icon: <FaFilter />, color: 'from-indigo-500 to-emerald-500' },
                { title: 'Optimization', icon: <FaSync className="animate-spin-slow" />, color: 'from-emerald-500 to-teal-500' },
              ].map((step, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${step.color} flex items-center justify-center text-white text-xs shadow-md border border-white/10`}>
                    {step.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-mono text-industry-muted block uppercase tracking-wider">Step 0{idx+1}</span>
                    <span className="text-xs font-bold text-white block truncate">{step.title}</span>
                  </div>
                  {idx < 3 && (
                    <motion.div
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-industry-primary text-xs"
                    >
                      <FaArrowRight />
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Flow line animation inside the sidebar */}
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden relative">
              <motion.div 
                className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-industry-primary via-industry-secondary to-industry-success rounded-full"
                animate={{
                  left: ['-100%', '100%'],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{ width: '40%' }}
              />
            </div>
          </div>
        </div>

        {/* Bottom row: Recycling Flow Animation with horizontal step indicators */}
        <div className="w-full h-16 glass-card border border-white/5 rounded-xl px-4 flex items-center justify-between text-[10px] font-mono select-none overflow-hidden relative">
          
          {/* Moving particles flowing in the background */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
            <motion.div 
              className="w-[200%] h-full bg-gradient-to-r from-transparent via-industry-primary to-transparent"
              style={{
                backgroundSize: '20px 20px',
                backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)'
              }}
              animate={{ x: [0, -120] }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            />
          </div>

          {[
            'Raw Material',
            'Production',
            'Steel Scrap',
            'Slag Recovery',
            'AI Segregation',
            'Recycling Loop'
          ].map((stage, idx) => (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center justify-center z-10 px-1">
                <span className="text-white/40 block text-[8px] mb-0.5">0{idx+1}</span>
                <span className="text-white font-bold tracking-wide">{stage}</span>
              </div>
              {idx < 5 && (
                <div className="flex items-center justify-center text-industry-primary/40 text-xs z-10">
                  <motion.div
                    animate={{
                      opacity: [0.3, 1, 0.3],
                      scale: [0.9, 1.2, 0.9]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: idx * 0.25
                    }}
                  >
                    ➔
                  </motion.div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 3. Floating Analytics Cards */}
      {/* Card 1: Prediction Accuracy */}
      <motion.div
        className="absolute top-8 left-[-16px] z-20 glass-card px-4 py-3 rounded-xl shadow-glow-blue border border-white/10 backdrop-blur-md flex items-center space-x-3 w-44 hover:border-industry-primary/30 transition-colors"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-industry-primary animate-pulse" />
        <div>
          <span className="text-[10px] font-mono text-industry-muted block uppercase">Accuracy</span>
          <span className="text-sm font-bold text-white font-mono">98% Accuracy</span>
        </div>
      </motion.div>

      {/* Card 2: Steel Recovery */}
      <motion.div
        className="absolute top-12 right-[-20px] z-20 glass-card px-4 py-3 rounded-xl shadow-glow-green border border-white/10 backdrop-blur-md flex items-center space-x-3 w-40 hover:border-industry-success/30 transition-colors"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-industry-success animate-pulse" />
        <div>
          <span className="text-[10px] font-mono text-industry-muted block uppercase">Yield</span>
          <span className="text-sm font-bold text-white font-mono">91% Recovery</span>
        </div>
      </motion.div>

      {/* Card 3: Waste Reduction */}
      <motion.div
        className="absolute top-[180px] left-[-32px] z-20 glass-card px-4 py-3 rounded-xl shadow-glow-orange border border-white/10 backdrop-blur-md flex items-center space-x-3 w-44 hover:border-industry-warning/30 transition-colors"
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-industry-warning animate-pulse" />
        <div>
          <span className="text-[10px] font-mono text-industry-muted block uppercase">Reduction</span>
          <span className="text-sm font-bold text-white font-mono">32% Less Waste</span>
        </div>
      </motion.div>

      {/* Card 4: Carbon Reduction */}
      <motion.div
        className="absolute top-[210px] right-[-24px] z-20 glass-card px-4 py-3 rounded-xl shadow-glow-blue border border-white/10 backdrop-blur-md flex items-center space-x-3 w-44 hover:border-industry-secondary/30 transition-colors"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
        <div>
          <span className="text-[10px] font-mono text-industry-muted block uppercase">Sustainability</span>
          <span className="text-sm font-bold text-white font-mono">35% CO₂ Cut</span>
        </div>
      </motion.div>

      {/* Card 5: ESG Score */}
      <motion.div
        className="absolute bottom-[90px] left-[-10px] z-20 glass-card px-4 py-3 rounded-xl shadow-md border border-white/10 backdrop-blur-md flex items-center space-x-3 w-36 hover:border-emerald-500/30 transition-colors"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      >
        <span className="text-xs font-black bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono">AA+</span>
        <div>
          <span className="text-[10px] font-mono text-industry-muted block uppercase">ESG Profile</span>
          <span className="text-xs font-bold text-white">Highly Compliant</span>
        </div>
      </motion.div>

      {/* Card 6: AI Active */}
      <motion.div
        className="absolute bottom-[100px] right-[-10px] z-20 glass-card px-4 py-3 rounded-xl shadow-glow-blue border border-white/10 backdrop-blur-md flex items-center space-x-3 w-36 hover:border-industry-primary/30 transition-colors"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
        </span>
        <div>
          <span className="text-[10px] font-mono text-industry-muted block uppercase">System Status</span>
          <span className="text-xs font-bold text-white font-mono">AI Engine Active</span>
        </div>
      </motion.div>
    </div>
  );
};

export default HeroFactoryAnimation;
