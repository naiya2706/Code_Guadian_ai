import React, { useState, useEffect } from 'react';
import { 
  Bot, RefreshCw, Github, Sparkles, Code2, Cpu, LogOut, User, CheckCircle2, ShieldCheck, Cloud
} from 'lucide-react';
import { RepoFile, BugReport } from './types';

// Import our core components
import CodeEditor from './components/CodeEditor';
import AuthOverlay from './components/AuthOverlay';
import MetricCard from './components/MetricCard';
import { supabase } from './lib/supabase';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pseudocuders_is_auth') === 'true';
    } catch {
      return false;
    }
  });
  const [userEmail, setUserEmail] = useState<string>(() => {
    try {
      return localStorage.getItem('pseudocuders_email') || '';
    } catch {
      return '';
    }
  });
  const [isRealSupabase, setIsRealSupabase] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pseudocuders_is_supabase') === 'true';
    } catch {
      return false;
    }
  });
  const [files, setFiles] = useState<RepoFile[]>([]);
  const [isLoadingReview, setIsLoadingReview] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isGeminiLive, setIsGeminiLive] = useState<boolean>(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);
  const [showSyncToast, setShowSyncToast] = useState<boolean>(false);
  const [syncedFileName, setSyncedFileName] = useState<string>('');

  // Session Stats State (persist based on active operator context)
  const [totalBugsResolved, setTotalBugsResolved] = useState<number>(0);
  const [totalLinesRefactored, setTotalLinesRefactored] = useState<number>(0);
  const [activeAuditScore, setActiveAuditScore] = useState<number>(85.0);

  useEffect(() => {
    if (userEmail) {
      const sanitized = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
      const savedBugs = localStorage.getItem(`pseudocuders_bugs_resolved_${sanitized}`);
      const savedLines = localStorage.getItem(`pseudocuders_lines_refactored_${sanitized}`);
      const savedScore = localStorage.getItem(`pseudocuders_audit_score_${sanitized}`);

      setTotalBugsResolved(savedBugs ? parseInt(savedBugs, 10) : 0);
      setTotalLinesRefactored(savedLines ? parseInt(savedLines, 10) : 0);
      setActiveAuditScore(savedScore ? parseFloat(savedScore) : 85.0);
    } else {
      setTotalBugsResolved(0);
      setTotalLinesRefactored(0);
      setActiveAuditScore(85.0);
    }
  }, [userEmail]);

  const handleBugsResolvedUpdate = (count: number) => {
    if (!userEmail) return;
    const sanitized = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    setTotalBugsResolved(prev => {
      const updated = prev + count;
      localStorage.setItem(`pseudocuders_bugs_resolved_${sanitized}`, updated.toString());
      return updated;
    });
  };

  const handleLinesRefactoredUpdate = (count: number) => {
    if (!userEmail) return;
    const sanitized = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    setTotalLinesRefactored(prev => {
      const updated = prev + count;
      localStorage.setItem(`pseudocuders_lines_refactored_${sanitized}`, updated.toString());
      return updated;
    });
  };

  const handleAuditScoreUpdate = (score: number) => {
    if (!userEmail) return;
    const sanitized = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    setActiveAuditScore(score);
    localStorage.setItem(`pseudocuders_audit_score_${sanitized}`, score.toString());
  };

  // Custom cursor states
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(true);

  // 3D Tilt states for top Hero card
  const [heroTilt, setHeroTilt] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  const [heroGlare, setHeroGlare] = useState({ x: 0, y: 0, opacity: 0 });

  // 3D Tilt states for workspace card
  const [workspaceTilt, setWorkspaceTilt] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  const [workspaceGlare, setWorkspaceGlare] = useState({ x: 0, y: 0, opacity: 0 });

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const midX = rect.width / 2;
    const midY = rect.height / 2;
    const rotateY = ((x - midX) / midX) * 4;
    const rotateX = -((y - midY) / midY) * 4;
    setHeroTilt(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.006, 1.006, 1.006)`);
    setHeroGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100, opacity: 0.12 });
  };

  const handleHeroMouseLeave = () => {
    setHeroTilt('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setHeroGlare(prev => ({ ...prev, opacity: 0 }));
  };

  const handleWorkspaceMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const midX = rect.width / 2;
    const midY = rect.height / 2;
    const rotateY = ((x - midX) / midX) * 2;
    const rotateX = -((y - midY) / midY) * 2;
    setWorkspaceTilt(`perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.002, 1.002, 1.002)`);
    setWorkspaceGlare({ x: (x / rect.width) * 100, y: (y / rect.height) * 100, opacity: 0.08 });
  };

  const handleWorkspaceMouseLeave = () => {
    setWorkspaceTilt('perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setWorkspaceGlare(prev => ({ ...prev, opacity: 0 }));
  };

  // Default seeded custom code files (disabled - let users create their own)
  const DEFAULT_FILES: Record<string, string> = {};

  // Load and refresh workspace files list (isolated based on active session email)
  const fetchRepoFiles = async (emailToUse = userEmail) => {
    try {
      const emailQuery = emailToUse ? `?email=${encodeURIComponent(emailToUse)}` : '';
      const res = await fetch(`/api/repo/files${emailQuery}`);
      let data: RepoFile[] = await res.json();
      
      // Perform automated restoration syncing from localStorage and Supabase to survive ephemeral bounds and multi-device logins
      if (emailToUse) {
        const sanitized = emailToUse.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
        const storageKey = `pseudocuders_files_v1_${sanitized}`;
        try {
          const storedRaw = localStorage.getItem(storageKey);
          let storedFiles: Record<string, string> = storedRaw ? JSON.parse(storedRaw) : { ...DEFAULT_FILES };
          
          // Force removal of older unrequested default files from client memory sandbox
          const defaultFilesToRemove = ["auth_controller.py", "data_cruncher.py", "Calculator.java"];
          let deletedAny = false;
          for (const df of defaultFilesToRemove) {
            if (df in storedFiles) {
              delete storedFiles[df];
              deletedAny = true;
            }
          }
          if (deletedAny) {
            localStorage.setItem(storageKey, JSON.stringify(storedFiles));
          }

          let hasSyncedAnyFromSupabase = false;

          // 1. Core Supabase Cloud restore mapping sequence
          if (isRealSupabase && supabase) {
            try {
              const { data: dbNotes, error } = await supabase
                .from('workspace_notes')
                .select('file_path, content')
                .eq('user_email', emailToUse.toLowerCase().trim());

              if (!error && dbNotes) {
                // Select only rows formatted as 'file::...' which represents original workspace files (avoiding notes conflicts)
                // Filter out the old unrequested default files
                const dbFiles = dbNotes.filter(n => {
                  if (!n.file_path || !n.file_path.startsWith('file::')) return false;
                  const actualFilePath = n.file_path.substring(6);
                  return !defaultFilesToRemove.includes(actualFilePath);
                });
                
                for (const dbFile of dbFiles) {
                  const actualFilePath = dbFile.file_path.substring(6); // Extract fileName out of prefix 'file::'
                  const dbContent = dbFile.content || '';
                  
                  if (storedFiles[actualFilePath] !== dbContent) {
                    storedFiles[actualFilePath] = dbContent;
                    hasSyncedAnyFromSupabase = true;
                  }
                }
                
                if (hasSyncedAnyFromSupabase) {
                  localStorage.setItem(storageKey, JSON.stringify(storedFiles));
                }
              }
            } catch (dbLoadErr) {
              console.error("[Supabase Restore Exception] Core layer logic boundary failed:", dbLoadErr);
            }
          }

          // 2. Perform automated restoration syncing from client storage (which now has Supabase files merged!)
          let hasMissing = false;
          for (const [path, content] of Object.entries(storedFiles)) {
            if (!data.some(f => f.path === path)) {
              hasMissing = true;
              console.log(`Restoring client file backup ${path} up to Express memory sandbox...`);
              await fetch('/api/repo/write-file', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path, content: content as string, email: emailToUse })
              });
            }
          }

          if (hasMissing) {
            // Re-fetch files to correctly show newly restored file properties
            const reRes = await fetch(`/api/repo/files${emailQuery}`);
            const reData = await reRes.json();
            setFiles(reData);
            return;
          }
        } catch (e) {
          console.error("Failed to sync backup files with server disk:", e);
        }
      }

      setFiles(data);
    } catch (err) {
      console.error("Error loading workspace files:", err);
    }
  };

  // Check Gemini live configuration status
  const checkHealthStatus = async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setIsGeminiLive(data.geminiConfigured);
    } catch (err) {
      console.error("Error checking connection status:", err);
    }
  };

  // Load user files dynamically whenever authenticated state or email context is updated
  useEffect(() => {
    if (isAuthenticated && userEmail) {
      fetchRepoFiles(userEmail);
    } else {
      setFiles([]);
    }
  }, [isAuthenticated, userEmail]);

  useEffect(() => {
    checkHealthStatus();

    // Detect touch inputs vs precision mouse cursor pointing
    const touchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsMobileDevice(touchDevice);

    const handleGlobalMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });

      const target = e.target as HTMLElement | null;
      if (target) {
        const isClickable = 
          target.tagName === 'BUTTON' || 
          target.tagName === 'A' || 
          target.tagName === 'INPUT' || 
          target.tagName === 'SELECT' || 
          target.tagName === 'TEXTAREA' || 
          target.closest('button') || 
          target.closest('a') || 
          target.closest('.cursor-pointer') ||
          target.classList.contains('cursor-pointer') ||
          target.getAttribute('role') === 'button';
        setIsHovering(!!isClickable);
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, []);

  // Trigger scanning files using Gemini model or simulator fallbacks (user-scoped)
  const handleScanRepositoryFile = async (filePath: string) => {
    setIsLoadingReview(true);
    try {
      const res = await fetch('/api/agent/trigger-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath, email: userEmail })
      });
      const data = await res.json();
      return data;
    } finally {
      setIsLoadingReview(false);
    }
  };

  // Overwrite code file manually on server state (user-scoped)
  const handleWriteRepositoryFile = async (path: string, content: string) => {
    try {
      if (userEmail) {
        const sanitized = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
        const storageKey = `pseudocuders_files_v1_${sanitized}`;
        try {
          const storedRaw = localStorage.getItem(storageKey);
          const storedFiles = storedRaw ? JSON.parse(storedRaw) : { ...DEFAULT_FILES };
          storedFiles[path] = content;
          localStorage.setItem(storageKey, JSON.stringify(storedFiles));
        } catch (e) {
          console.error("Local save exception:", e);
        }

        // Parallel sync of code file content dynamically up to Supabase workspace_notes
        if (isRealSupabase && supabase) {
          try {
            const dbFilePath = `file::${path}`; // Prevent overlap with local scratchpad logs/notes
            await supabase
              .from('workspace_notes')
              .upsert({
                user_email: userEmail.toLowerCase().trim(),
                file_path: dbFilePath,
                content: content || '',
                updated_at: new Date().toISOString()
              }, {
                onConflict: 'user_email,file_path'
              });
            console.log(`[Supabase Store]: Synced file ${path} directly to workspace_notes Cloud DB.`);

            // Also store a historical snapshot for this user's file revisions
            const historyPath = `history::${path}::${new Date().toISOString()}`;
            await supabase
              .from('workspace_notes')
              .insert({
                user_email: userEmail.toLowerCase().trim(),
                file_path: historyPath,
                content: content || '',
                updated_at: new Date().toISOString()
              });
            console.log(`[Supabase Store]: Archived historical backup for ${path} in Cloud DB.`);
            
            // Trigger cloud auto-saving toast confirmation message
            setSyncedFileName(path);
            setShowSyncToast(true);
            // Hide after a brief delay
            const timer = setTimeout(() => {
              setShowSyncToast(false);
            }, 2500);
          } catch (dbErr) {
            console.error("Failed to write file to Supabase workspace_notes:", dbErr);
          }
        }
      }

      const res = await fetch('/api/repo/write-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, content, email: userEmail })
      });
      await res.json();
      await fetchRepoFiles(userEmail); // Reload list to reflect changed sizes & files
    } catch (err) {
      console.error("Error writing source file:", err);
    }
  };

  // Reset workspace state back to default buggy files (user-scoped)
  const handleRefactorReset = async () => {
    setIsSyncing(true);
    try {
      if (userEmail) {
        const sanitized = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
        const storageKey = `pseudocuders_files_v1_${sanitized}`;
        try {
          localStorage.setItem(storageKey, JSON.stringify(DEFAULT_FILES));
        } catch (e) {}

        // Clean up any files stored in Supabase under file:: prefix when resetting
        if (isRealSupabase && supabase) {
          try {
            const { data: dbNotes, error: selectError } = await supabase
              .from('workspace_notes')
              .select('file_path')
              .eq('user_email', userEmail.toLowerCase().trim());
              
            if (!selectError && dbNotes) {
              const filePathsToDelete = dbNotes
                .map(item => item.file_path)
                .filter(p => p && p.startsWith('file::'));
                
              if (filePathsToDelete.length > 0) {
                await supabase
                  .from('workspace_notes')
                  .delete()
                  .eq('user_email', userEmail.toLowerCase().trim())
                  .in('file_path', filePathsToDelete);
                console.log(`[Supabase Store]: Cleaned up ${filePathsToDelete.length} files from workspace_notes Cloud DB.`);
              }
            }
          } catch (dbErr) {
            console.error("Failed to clean up files in Supabase during reset:", dbErr);
          }
        }
      }

      const res = await fetch('/api/repo/reset', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail })
      });
      await res.json();
      await fetchRepoFiles(userEmail);
    } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogoutOnAgreement = () => {
    setIsAuthenticated(false);
    setUserEmail('');
    setIsRealSupabase(false);
    setShowLogoutConfirm(false);
    try {
      localStorage.removeItem('pseudocuders_is_auth');
      localStorage.removeItem('pseudocuders_email');
      localStorage.removeItem('pseudocuders_is_supabase');
    } catch (e) {}
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-cyber-lime/30 selection:text-white bg-[#060709] text-slate-100 animate-fadeIn justify-center">
      
      {!isAuthenticated ? (
        <div className="flex-1 flex items-center justify-center p-4 relative bg-[#060709]">
          <AuthOverlay 
            onAuthSuccess={(email, isReal) => {
              setIsAuthenticated(true);
              setUserEmail(email);
              setIsRealSupabase(isReal);
              try {
                localStorage.setItem('pseudocuders_is_auth', 'true');
                localStorage.setItem('pseudocuders_email', email);
                localStorage.setItem('pseudocuders_is_supabase', isReal ? 'true' : 'false');
              } catch (e) {}
            }} 
          />
        </div>
      ) : (
        <>
          {/* EXTREMELY POLISHED SYSTEM HEADER */}
          <header className="border-b border-cyber-lime/10 sticky top-0 z-50 py-3 px-4 md:py-4 md:px-6 bg-[#090b0e]/95 backdrop-blur-md">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Logo & Subtitle */}
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center bg-cyber-lime/10 border border-cyber-lime/20 p-2 rounded-xl text-cyber-lime shadow-inner shadow-cyber-lime/20">
                  <Bot className="w-5 h-5 animate-pulse text-cyber-lime" />
                  <div className="absolute -inset-0.5 bg-cyber-lime/10 rounded-xl blur opacity-30" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-white text-base font-mono font-bold tracking-widest uppercase">
                      PseudoCuders <span className="text-cyber-lime">AI</span>
                    </h1>
                    <span className="text-[9px] font-mono bg-cyber-lime/10 border border-cyber-lime/20 text-cyber-lime px-2 py-0.5 rounded font-extrabold tracking-widest">
                      RECTIFY HUB
                    </span>
                  </div>
                </div>
              </div>

              {/* Connection Signals & Auth Controls */}
              <div className="flex items-center flex-wrap gap-4 text-xs">
                <div className="flex items-center gap-2 border bg-white/[0.02] border-white/5 p-1.5 px-3 rounded-xl">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyber-lime animate-pulse" />
                  <span className="text-[9.5px] font-mono uppercase text-slate-300">
                    Operator: <strong className="text-white">{userEmail}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleLogout}
                    className="p-2 py-1.5 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 text-rose-400 rounded-xl cursor-pointer transition flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold tracking-wider"
                    title="Logout Operator Session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </button>
                </div>
              </div>

            </div>
          </header>

          {/* CORE SINGLE SCREEN WORKSPACE */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-3.5 sm:p-6 space-y-4 sm:space-y-6">



            {/* SESSION STATISTICS DASHBOARD OVERVIEW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
              <MetricCard
                id="total_bugs_resolved"
                title="Total Bugs Resolved"
                value={`${totalBugsResolved} bugs`}
                icon={CheckCircle2}
                subtext="Scanned vulnerabilities cleanly neutralized with interactive patch solutions."
                trend={totalBugsResolved > 0 ? "up" : "neutral"}
                trendValue={totalBugsResolved > 0 ? `+${totalBugsResolved} Resolved` : "Steady"}
                color="emerald"
              />
              <MetricCard
                id="total_lines_refactored"
                title="Total Lines Refactored"
                value={`${totalLinesRefactored.toLocaleString()} lines`}
                icon={Code2}
                subtext="Total code statements audited, rewrote, or manually formatted."
                trend={totalLinesRefactored > 0 ? "up" : "neutral"}
                trendValue={totalLinesRefactored > 0 ? `+${totalLinesRefactored}` : "0"}
                color="indigo"
              />
              <MetricCard
                id="security_score"
                title="Active Audit Score"
                value={`${activeAuditScore.toFixed(1)}%`}
                icon={ShieldCheck}
                subtext={activeAuditScore >= 90 ? "SECURE STATUS" : activeAuditScore >= 75 ? "STABLE STATUS" : "ATTENTION MANDATED"}
                trend={activeAuditScore >= 85 ? "up" : "down"}
                trendValue={`${activeAuditScore >= 85 ? "Strong" : "Weak"}`}
                color="cyan"
              />
            </div>

            {/* Workspace card container with custom cursor depth */}
            <div
              onMouseMove={handleWorkspaceMouseMove}
              onMouseLeave={handleWorkspaceMouseLeave}
              style={{ 
                transform: workspaceTilt, 
                transition: 'transform 0.25s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.3s' 
              }}
              className="relative rounded-2xl transition-all duration-300 shadow-[0_30px_70px_rgba(0,0,0,0.85)] border border-white/5 hover:border-cyber-lime/15 overflow-hidden"
            >
              {/* Subtle Glare reflection */}
              <div 
                className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_var(--glare-x)_var(--glare-y),_rgba(173,245,0,0.06)_0%,_transparent_60%)] transition-opacity duration-300"
                style={{
                  '--glare-x': `${workspaceGlare.x}%`,
                  '--glare-y': `${workspaceGlare.y}%`,
                  opacity: workspaceGlare.opacity
                } as React.CSSProperties}
              />

              <CodeEditor 
                id="guardian-code-workspace"
                files={files}
                onScanFile={handleScanRepositoryFile}
                onWriteFile={handleWriteRepositoryFile}
                isLoadingReview={isLoadingReview}
                userEmail={userEmail}
                isRealSupabase={isRealSupabase}
                onBugsResolved={handleBugsResolvedUpdate}
                onLinesRefactored={handleLinesRefactoredUpdate}
                onAuditScoreUpdate={handleAuditScoreUpdate}
              />
            </div>

          </main>

          {/* ELEGANT DIALOG FOR LOGOUT OPERATOR CONFIRMATION */}
          {showLogoutConfirm && (
            <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
              <div className="w-full max-w-sm border border-rose-500/20 rounded-2xl bg-[#090b0e] p-6 shadow-[0_25px_60px_rgba(0,0,0,0.9)] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500/40 via-red-500/40 to-rose-500/40" />
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-rose-400">
                    <div className="p-2 bg-rose-500/10 rounded-xl border border-rose-500/20">
                      <LogOut className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-white text-xs font-mono font-bold tracking-widest uppercase">
                        Disconnect Session?
                      </h3>
                      <p className="text-[9px] text-slate-500 uppercase tracking-tight font-mono">Operator Identity Revocation</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-350 leading-relaxed font-mono">
                    Are you sure you want to log out of your session? Your active real-time connection will be safely paused.
                  </p>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowLogoutConfirm(false)}
                      className="flex-1 py-2 bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] text-white hover:text-cyber-lime rounded-xl text-[10px] font-mono tracking-wider font-bold uppercase transition"
                    >
                      Bypass / Stay
                    </button>
                    <button
                      type="button"
                      onClick={confirmLogoutOnAgreement}
                      className="flex-1 py-2 bg-rose-600/20 border border-rose-500/30 hover:bg-rose-600/40 text-rose-200 hover:text-white rounded-xl text-[10px] font-mono tracking-wider font-bold uppercase transition"
                    >
                      Verify & Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PLATFORM FOOTER */}
          {showSyncToast && (
            <div className="fixed bottom-6 right-6 z-[250] flex items-center gap-3 bg-[#0d1016]/95 border border-cyber-lime/40 p-3 px-4 rounded-xl shadow-[0_12px_40px_rgba(173,245,0,0.15)] backdrop-blur-md animate-fadeIn transition-all duration-300">
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-cyber-lime/25 rounded-full filter blur-[4px] animate-pulse" />
                <div className="relative p-1.5 bg-cyber-lime/10 border border-cyber-lime/20 rounded-lg text-cyber-lime">
                  <Cloud className="w-4 h-4 animate-bounce" />
                </div>
              </div>
              <div className="font-mono">
                <span className="text-white text-[11px] font-bold tracking-wider block">Auto-saving to cloud...</span>
                {syncedFileName && (
                  <span className="text-[9px] text-slate-400 block mt-0.5 uppercase tracking-tighter">
                    Synced <span className="text-cyber-lime font-bold">{syncedFileName}</span> to remote bucket
                  </span>
                )}
              </div>
            </div>
          )}

          <footer className="border-t border-white/5 py-4 px-6 md:px-12 bg-black/[0.15] text-[10px] font-mono text-slate-500 flex flex-col sm:flex-row justify-between items-center max-w-7xl w-full mx-auto gap-3">
            <span>© 2026 PseudoCuders AI. Developed with pride by <span className="text-cyber-lime font-bold">Harsh, Harsh, and Naiya</span>.</span>
          </footer>
        </>
      )}

      {/* Advanced dynamic glass glowing custom neon pointer overlay trail */}
      {mousePos.x >= 0 && mousePos.y >= 0 && (
        <>
          {/* Outer fuzzy aura glow ring */}
          <div 
            className="fixed pointer-events-none z-[99999] rounded-full border border-cyber-lime/70 transition-all duration-300 ease-out -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
            style={{
              left: `${mousePos.x}px`,
              top: `${mousePos.y}px`,
              width: isHovering ? '44px' : '26px',
              height: isHovering ? '44px' : '26px',
              backgroundColor: isHovering ? 'rgba(173,245,0,0.08)' : 'rgba(173,245,0,0.02)',
              boxShadow: isHovering 
                ? '0 0 16px rgba(173,245,0,0.4), inset 0 0 8px rgba(173,245,0,0.1)' 
                : '0 0 8px rgba(173,245,0,0.15)',
            }}
          />
          {/* Inner high-luminous pointer core dot */}
          <div 
            className="fixed pointer-events-none z-[99999] bg-cyber-lime rounded-full transition-all duration-[60ms] ease-out -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
            style={{
              left: `${mousePos.x}px`,
              top: `${mousePos.y}px`,
              width: isHovering ? '7px' : '4px',
              height: isHovering ? '7px' : '4px',
              boxShadow: '0 0 8px #ccff00, 0 0 16px #ccff00',
            }}
          />
        </>
      )}

    </div>
  );
}
