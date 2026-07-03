import React, { useEffect, useRef } from 'react';
import { 
  Bot, RefreshCw, Terminal, CheckCircle2, AlertTriangle, 
  Play, Settings, ShieldAlert, Cpu
} from 'lucide-react';
import { TimelineStep, Agent } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface AgentTerminalProps {
  id: string;
  steps: TimelineStep[];
  isFixingActive: boolean;
  onTriggerFix: () => void;
}

export default function AgentTerminal({
  id,
  steps,
  isFixingActive,
  onTriggerFix
}: AgentTerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [steps]);

  const agents: Agent[] = [
    { id: '1', role: 'coordinator', name: 'Coordinator Agent', status: isFixingActive ? 'working' : 'idle', avatar: '🤖', color: 'text-indigo-400 border-indigo-500/20' },
    { id: '2', role: 'reviewer', name: 'Review Agent', status: isFixingActive ? 'analyzing' : 'idle', avatar: '🔍', color: 'text-cyan-400 border-cyan-500/20' },
    { id: '3', role: 'security', name: 'Security Agent', status: isFixingActive ? 'analyzing' : 'idle', avatar: '🛡️', color: 'text-rose-400 border-rose-500/20' },
    { id: '4', role: 'bugfixer', name: 'Bug Fix Agent', status: isFixingActive ? 'working' : 'idle', avatar: '🔧', color: 'text-amber-400 border-amber-500/20' },
    { id: '5', role: 'tester', name: 'Test Agent', status: isFixingActive ? 'testing' : 'idle', avatar: '🧪', color: 'text-emerald-400 border-emerald-500/20' },
    { id: '6', role: 'documenter', name: 'Doc Agent', status: 'idle', avatar: '📝', color: 'text-slate-400 border-slate-500/20' }
  ];

  return (
    <div id={id} className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar: Available custom Agents */}
      <div className="lg:col-span-1 glass-panel rounded-2xl p-5 border border-white/10 flex flex-col gap-4">
        <div>
          <h4 className="text-white font-medium text-sm tracking-wide uppercase flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            Cooperative Agents
          </h4>
          <p className="text-xs text-slate-400 mt-1">Multi-agent orchestrations and active statuses.</p>
        </div>

        <div className="flex flex-col gap-2.5 mt-2">
          {agents.map((agent) => (
            <div 
              key={agent.id} 
              className={`p-3 rounded-xl border bg-white/[0.02] flex items-center justify-between text-xs transition-colors duration-250 
                ${agent.status !== 'idle' ? 'border-indigo-500/30 bg-indigo-500/5' : 'border-white/10'}
              `}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">{agent.avatar}</span>
                <div>
                  <h5 className="font-semibold text-slate-200">{agent.name}</h5>
                  <p className="text-[10px] text-slate-400 capitalize">{agent.status}</p>
                </div>
              </div>
              <span className="flex h-2 w-2 relative">
                {agent.status !== 'idle' && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                )}
                <span className={`relative inline-flex rounded-full h-2 w-2 
                  ${agent.status === 'working' ? 'bg-indigo-400' : ''}
                  ${agent.status === 'analyzing' ? 'bg-cyan-400' : ''}
                  ${agent.status === 'testing' ? 'bg-emerald-400' : ''}
                  ${agent.status === 'idle' ? 'bg-slate-500' : ''}
                `}></span>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-white/10">
          <button 
            onClick={onTriggerFix}
            disabled={isFixingActive}
            className={`w-full py-2.5 px-4 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer
              ${isFixingActive 
                ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10'
              }
            `}
          >
            {isFixingActive ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Healing Active...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                Trigger Self-Healing
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Terminal Shell showing execution output steps */}
      <div className="lg:col-span-3 glass-panel rounded-2xl border border-white/10 flex flex-col h-[520px] overflow-hidden">
        {/* Terminal Header */}
        <div className="bg-white/[0.02] px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/75"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/75"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/75"></span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 tracking-wide flex items-center gap-2 ml-2">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              agent-orchestrator@codegen-ai:~
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/10 px-2 py-0.5 rounded font-mono">
              Mode: Autonomous
            </span>
          </div>
        </div>

        {/* Scrolling console lines block */}
        <div ref={scrollRef} className="flex-1 p-5 overflow-y-auto font-mono text-xs space-y-4 bg-white/[0.01]">
          {steps.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-12">
              <Bot className="w-10 h-10 text-slate-600 animate-pulse mb-3" />
              <p className="text-slate-400 font-medium">Ready For Platform Action</p>
              <p className="text-[11px] text-slate-500 max-w-xs mt-1">
                Click "Trigger Self-Healing" to execute the 10-step autonomous agent pipeline.
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {steps.map((step, index) => {
                const isErr = step.status === 'error';
                const isWarn = step.status === 'warning';
                const isSuccess = step.status === 'success';

                return (
                  <motion.div 
                    key={step.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-1.5 terminal-line text-[11px]"
                  >
                    {/* Timestamp & Agent header line */}
                    <div className="flex items-center gap-2 text-slate-500">
                      <span>[{step.timestamp.split('T')[1].substr(0, 8)}]</span>
                      <span className={`uppercase font-bold tracking-wider rounded px-1.5 py-0.5 text-[9px] border
                        ${step.agent === 'coordinator' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/10' : ''}
                        ${step.agent === 'reviewer' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/10' : ''}
                        ${step.agent === 'bugfixer' ? 'bg-amber-500/10 text-amber-400 border-amber-500/10' : ''}
                        ${step.agent === 'tester' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' : ''}
                        ${step.agent === 'security' ? 'bg-rose-500/10 text-rose-400 border-rose-500/10' : ''}
                        ${step.agent === 'documenter' ? 'bg-slate-500/10 text-slate-400 border-slate-500/10' : ''}
                      `}>
                        {step.agent}
                      </span>
                      {step.toolUsed && (
                        <span className="text-slate-400 flex items-center gap-1 bg-slate-800/40 px-1.5 py-0.5 rounded text-[10px]">
                          <Settings className="w-3 h-3 text-cyan-400" />
                          tool::{step.toolUsed}
                        </span>
                      )}
                    </div>

                    {/* Agent Thought */}
                    <p className="text-slate-200 font-sans leading-relaxed pl-1 border-l-2 border-slate-800">
                      {step.thought}
                    </p>

                    {/* Optional step details / Tool Output */}
                    {step.toolArgs && (
                      <div className="bg-white/5 rounded-lg p-2.5 border border-white/10 space-y-1 mt-1">
                        <p className="text-[10px] text-slate-400 font-mono">Arguments: <span className="text-indigo-300">{step.toolArgs}</span></p>
                        {step.output && (
                          <div className="mt-1.5 pt-1.5 border-t border-white/10">
                            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mb-1">
                              {isErr ? (
                                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                              ) : isWarn ? (
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                              Console response:
                            </p>
                            <pre className={`text-[10px] leading-relaxed overflow-x-auto font-mono rounded mt-0.5 text-wrap p-1 
                              ${isErr ? 'text-rose-400 bg-rose-500/5' : ''}
                              ${isWarn ? 'text-amber-400 bg-amber-500/5' : ''}
                              ${isSuccess ? 'text-emerald-400 bg-emerald-500/5' : ''}
                              ${step.status === 'info' ? 'text-slate-300' : ''}
                            `}>
                              {step.output}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}

          {isFixingActive && (
            <div className="flex items-center gap-2 text-indigo-400 text-[11px] animate-pulse py-2">
              <span className="h-1.5 w-1.5 bg-indigo-400 rounded-full animate-ping"></span>
              Agent thinking of next optimization loop...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
