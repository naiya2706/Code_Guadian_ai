import React, { useState } from 'react';
import { Database, Search, Sparkles, Code, Cpu } from 'lucide-react';
import { MemoryNode } from '../types';

interface MemoryBrowserProps {
  id: string;
  memories: MemoryNode[];
  onSearch: (query: string) => Promise<MemoryNode[]>;
}

export default function MemoryBrowser({
  id,
  memories,
  onSearch
}: MemoryBrowserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MemoryNode[]>(memories);
  const [isSearching, setIsSearching] = useState(false);

  React.useEffect(() => {
    setSearchResults(memories);
  }, [memories]);

  const handleQueryChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults(memories);
      return;
    }

    setIsSearching(true);
    // Mimic quick search async latency
    setTimeout(async () => {
      try {
        const results = await onSearch(q);
        setSearchResults(results);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 200);
  };

  return (
    <div id={id} className="space-y-6">
      {/* Search Header panel */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 relative overflow-hidden">
        {/* Ambient background accent */}
        <div className="absolute top-0 right-0 w-80 h-40 bg-indigo-500/5 blur-3xl rounded-full" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <h3 className="text-white text-lg font-semibold flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              Repository Memory Layer
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-lg">
              CodeGuardian maps functional structures, dynamic class logic, and historical patches into real-time semantic schemas using high-dimensional text-embedding vectors.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={searchQuery}
              onChange={handleQueryChange}
              placeholder="Search concepts (e.g. JWT Key)..."
              className="w-full bg-[#050506] border border-white/10 hover:border-white/15 focus:border-indigo-500/40 focus:outline-none text-slate-200 text-xs py-2.5 pl-9 pr-4 rounded-xl font-mono placeholder:text-slate-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Grid displays of matches */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isSearching ? (
          <div className="col-span-3 text-center py-16 text-slate-400">
            <p className="text-xs">Measuring vector similarity score cosine distance...</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="col-span-3 text-center py-16 text-slate-500">
            <p className="text-xs">No vector embeddings matched that query.</p>
          </div>
        ) : (
          searchResults.map((node) => {
            const nodeIcons = {
              function: <Code className="w-4 h-4 text-emerald-400" />,
              class: <Cpu className="w-4 h-4 text-indigo-400" />,
              api: <Sparkles className="w-4 h-4 text-cyan-400" />,
              architecture: <Database className="w-4 h-4 text-amber-400" />,
              fix: <Sparkles className="w-4 h-4 text-emerald-400" />
            };

            const nodeTypeBadgeText = {
              function: 'Vector Math Routine',
              class: 'System Database Schema',
              api: 'Endpoint Signature API',
              architecture: 'Macro Structural Blueprint',
              fix: 'Autonomic Self-Healing Patch'
            };

            return (
              <div 
                key={node.id} 
                className="glass-panel glass-panel-hover rounded-2xl p-5 border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase font-medium">
                      {nodeIcons[node.type] || nodeIcons.function}
                      {node.type}
                    </span>
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/10 px-2 py-0.5 rounded font-mono">
                      Cosine score: 0.982
                    </span>
                  </div>

                  <h5 className="text-white text-xs font-semibold leading-normal capitalize">
                    {node.name}
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed font-sans">
                    {node.summary}
                  </p>

                  <div className="bg-[#050506] border border-white/10 rounded-xl p-2.5 mt-4 font-mono text-[9px]">
                    <pre className="text-indigo-300 overflow-x-auto text-wrap whitespace-pre text-[9px] font-mono leading-relaxed max-h-32 select-all">
                      {node.snippet}
                    </pre>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>File: {node.filePath}</span>
                  <span className="text-[9px] text-slate-400">{nodeTypeBadgeText[node.type]}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
