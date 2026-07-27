import { motion } from 'framer-motion';

const StatCard = ({ title, value, unit = '', icon: Icon, colorClass = 'blue', subtext = '' }) => {
  const glowShadows = {
    blue: 'shadow-glow-blue border-blue-500/20 text-blue-400',
    green: 'shadow-glow-green border-emerald-500/20 text-emerald-400',
    orange: 'shadow-glow-orange border-amber-500/20 text-amber-400',
    red: 'shadow-glow-red border-red-500/20 text-red-400',
  };

  const borderColors = {
    blue: 'border-l-blue-500',
    green: 'border-l-emerald-500',
    orange: 'border-l-amber-500',
    red: 'border-l-red-500',
  };

  const bgIcons = {
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-emerald-500/10 text-emerald-400',
    orange: 'bg-amber-500/10 text-amber-400',
    red: 'bg-red-500/10 text-red-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`glass-card p-6 rounded-xl flex items-center justify-between border-l-4 ${borderColors[colorClass]} transition-all duration-300 hover:shadow-2xl`}
    >
      <div>
        <p className="text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono">{title}</p>
        <h3 className="text-3xl font-bold mt-2 text-industry-text tracking-tight font-mono">
          {value} <span className="text-sm font-medium text-industry-muted">{unit}</span>
        </h3>
        {subtext && <p className="text-xs text-industry-muted mt-1 font-mono">{subtext}</p>}
      </div>

      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bgIcons[colorClass]} border border-white/5`}>
        <Icon className="text-2xl" />
      </div>
    </motion.div>
  );
};

export default StatCard;
