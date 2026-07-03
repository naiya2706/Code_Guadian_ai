import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtext: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color: 'indigo' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'slate';
}

export default function MetricCard({
  id,
  title,
  value,
  icon: Icon,
  subtext,
  trend,
  trendValue,
  color
}: MetricCardProps) {
  const isSecurity = id === 'security_score' || title.toLowerCase().includes('security');
  const isAgents = id === 'active_agents' || title.toLowerCase().includes('agents');
  const isHealth = id === 'repo_health' || title.toLowerCase().includes('health');
  const isDebt = id === 'tech_debt' || title.toLowerCase().includes('debt');

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative overflow-hidden group rounded-xl border border-white/10 bg-[#0c0e12] p-5 shadow-2xl transition-all duration-300 hover:border-cyber-lime/40 hover:bg-[#0f1218]
        ${isSecurity ? 'border-l-4 border-l-cyber-lime' : ''}
      `}
    >
      {/* Decorative cyber grid highlight pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(204,255,0,0.05),transparent)] opacity-40 group-hover:opacity-75 transition-opacity duration-300" />
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-cyber-lime font-mono text-[10px] tracking-widest uppercase font-semibold">
            {title}
          </p>
          <h3 className="text-4xl font-bold tracking-tight text-white mt-2.5 font-sans">
            {value}
          </h3>
        </div>
        <div className={`p-2.5 rounded-xl border border-white/5 
          ${isSecurity || isAgents ? 'bg-cyber-lime/10 text-cyber-lime border-cyber-lime/20' : 'bg-white/5 text-slate-300'}
        `}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Specialty graphical status bars matching the screenshot */}
      <div className="relative z-10 mt-4 space-y-3">
        {isAgents && (
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div 
                key={i} 
                className={`h-1 flex-1 rounded-sm transition-all duration-350 
                  ${i <= 4 ? 'bg-cyber-lime shadow-sm shadow-cyber-lime/50' : 'bg-white/10'}
                `} 
              />
            ))}
          </div>
        )}

        {isHealth && (
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-cyan-400 h-full rounded-full shadow-sm shadow-cyan-400/50" 
              style={{ width: '94%' }} 
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          {trend && (
            <span className={`text-[11px] font-mono font-medium px-1.5 py-0.5 rounded flex items-center gap-0.5 
              ${trend === 'up' && !isDebt ? 'bg-cyber-lime/10 text-cyber-lime border border-cyber-lime/20' : ''}
              ${trend === 'down' || isDebt ? 'bg-rose-500/10 text-rose-400 border border-rose-500/10' : ''}
              ${trend === 'neutral' ? 'bg-slate-500/10 text-slate-400 border border-slate-500/10' : ''}
            `}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '•'} {trendValue}
            </span>
          )}
          {isSecurity && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-cyber-lime font-mono font-bold tracking-wider">
              <span className="w-2 h-2 rounded-full bg-cyber-lime animate-pulse" />
              ZERO VULNERABILITIES
            </span>
          )}
          {!isSecurity && (
            <span className="text-slate-400 text-xs font-medium leading-relaxed">
              {subtext}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
