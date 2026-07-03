import React, { useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-php';
import 'prismjs/components/prism-ruby';

import { 
  FileCode, Play, AlertCircle, CheckCircle2, ShieldAlert,
  Edit3, Save, RotateCcw, Sparkles, ChevronRight, Check,
  Plus, X, Languages, Code2, RefreshCw, Sparkle,
  Search, ChevronUp, ChevronDown, ArrowRight, Copy, Download,
  Settings, Bot, Archive, Database
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { RepoFile, BugReport } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface CodeEditorProps {
  id: string;
  files: RepoFile[];
  onScanFile: (path: string) => Promise<{ reviewedAt: string; issues: BugReport[] }>;
  onWriteFile: (path: string, content: string) => Promise<void>;
  isLoadingReview: boolean;
  userEmail?: string;
  isRealSupabase?: boolean;
  onBugsResolved?: (count: number) => void;
  onLinesRefactored?: (count: number) => void;
  onAuditScoreUpdate?: (score: number) => void;
}

const LANGUAGES = [
  { value: 'java', label: 'Java (.java)' },
  { value: 'js', label: 'JavaScript (.js)' },
  { value: 'ts', label: 'TypeScript (.ts)' },
  { value: 'cpp', label: 'C++ (.cpp)' },
  { value: 'py', label: 'Python (.py)' },
  { value: 'go', label: 'Go (.go)' },
  { value: 'rs', label: 'Rust (.rs)' },
  { value: 'cs', label: 'C# (.cs)' },
  { value: 'sql', label: 'SQL (.sql)' },
  { value: 'html', label: 'HTML (.html)' },
  { value: 'css', label: 'CSS (.css)' },
  { value: 'php', label: 'PHP (.php)' },
  { value: 'rb', label: 'Ruby (.rb)' },
];

const getFileMeta = (path: string) => {
  const ext = path.split('.').pop()?.toLowerCase() || '';
  switch (ext) {
    case 'cpp': case 'cc': case 'h': case 'hpp':
      return { icon: '⚙️', badge: 'C++ Source', color: 'text-blue-400', langKey: 'C++' };
    case 'py':
      return { icon: '🐍', badge: 'Python Script', color: 'text-amber-400', langKey: 'PYTHON' };
    case 'java':
      return { icon: '☕', badge: 'Java Source', color: 'text-orange-400', langKey: 'JAVA' };
    case 'js':
      return { icon: '🟨', badge: 'JavaScript Script', color: 'text-yellow-400', langKey: 'JAVASCRIPT' };
    case 'ts':
      return { icon: '🟦', badge: 'TypeScript Script', color: 'text-sky-450', langKey: 'TYPESCRIPT' };
    case 'go':
      return { icon: '🐹', badge: 'Go Logic', color: 'text-cyan-400', langKey: 'GO' };
    case 'rs':
      return { icon: '🦀', badge: 'Rust Library', color: 'text-rose-500', langKey: 'RUST' };
    case 'cs':
      return { icon: '🟣', badge: 'C# Database Call', color: 'text-purple-400', langKey: 'C#' };
    case 'sql':
      return { icon: '🗄️', badge: 'SQL Queries', color: 'text-emerald-400', langKey: 'SQL' };
    case 'html':
      return { icon: '🌐', badge: 'HTML Document', color: 'text-rose-450', langKey: 'HTML' };
    case 'css':
      return { icon: '🎨', badge: 'CSS Stylesheet', color: 'text-pink-400', langKey: 'CSS' };
    case 'php':
      return { icon: '🐘', badge: 'PHP Server Logic', color: 'text-indigo-400', langKey: 'PHP' };
    case 'rb':
      return { icon: '💎', badge: 'Ruby Logic', color: 'text-red-500', langKey: 'RUBY' };
    default:
      return { icon: '📄', badge: `${ext.toUpperCase()} Source`, color: 'text-slate-450', langKey: ext.toUpperCase() };
  }
};

const getTemplateForExtension = (ext: string): string => {
  switch (ext) {
    case 'cpp':
      return `// C++ Sandbox Code File\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Paste your buggy C++ code here\n    cout << "Analyzing dynamic memory and pointers..." << endl;\n    return 0;\n}\n`;
    case 'py':
      return `# Python Sandbox Code File\nimport sys\n\ndef run_cruncher():\n    # Paste your buggy Python code here\n    print("Analyzing arrays and loops...")\n\nif __name__ == "__main__":\n    run_cruncher()\n`;
    case 'java':
      return `// Java Sandbox Code File\nimport java.util.*;\n\npublic class Sandbox {\n    public static void main(String[] args) {\n        // Paste your buggy Java code here\n        System.out.println("Analyzing NullPointers and memory allocations...");\n    }\n}\n`;
    case 'js':
      return `// JavaScript Sandbox Code File\nconst runAnalysis = async () => {\n    // Paste your buggy JavaScript here\n    console.log("Analyzing async execution & event loops...");\n};\n\nrunAnalysis();\n`;
    case 'ts':
      return `// TypeScript Sandbox Code File\ninterface Config {\n    enabled: boolean;\n    timeout: number;\n}\n\nasync function bootstrap(settings: Config): Promise<void> {\n    // Paste your buggy TypeScript here\n    console.log("Bootstrap starting safely...", settings);\n}\n`;
    case 'go':
      return `// Go Sandbox Code File\npackage main\n\nimport "fmt"\n\nfunc main() {\n    // Paste your buggy Go code here\n    fmt.Println("Analyzing concurrency & channel metrics...")\n}\n`;
    case 'rs':
      return `// Rust Sandbox Code File\nfn main() {\n    // Paste your buggy Rust code here\n    println!("Analyzing lifetimes and memory safety bounds...");\n}\n`;
    case 'cs':
      return `// C# Sandbox Code File\nusing System;\n\npublic class Program {\n    public static void Main() {\n        // Paste your buggy C# code here\n        Console.WriteLine("Analyzing dynamic exception frames...");\n    }\n}\n`;
    case 'sql':
      return `-- SQL Sandbox Script\nSELECT * FROM user_records\nWHERE id = 12345;\n-- Paste your queries here to scan for SQL Injection and index optimization\n`;
    case 'html':
      return `<!-- HTML Playground Screen -->\n<!DOCTYPE html>\n<html>\n<head>\n    <title>Sandbox Test</title>\n</head>\n<body>\n    <h1>Paste any markup to test responsiveness and tags</h1>\n</body>\n</html>\n`;
    case 'css':
      return `/* CSS Stylesheet Sandbox */\nbody {\n    background-color: #060709;\n    color: #ffffff;\n    font-family: system-ui;\n}\n`;
    case 'php':
      return `<?php\n// PHP Sandbox Script\n$admin_role = "user";\n// Paste PHP code to audit dynamic parameters\necho "PHP Sandbox analytics active.";\n`;
    case 'rb':
      return `# Ruby Sandbox Script\nclass Controller\n  def initialize\n    # Paste Ruby code\n  end\nend\n`;
    default:
      return `// Customized Scratchpad\n// Paste or type your ${ext.toUpperCase()} program codes to analyze\n`;
  }
};

export const SYNTAX_THEMES = {
  midnight: {
    bg: 'bg-[#050608]',
    text: 'text-slate-200',
    comment: 'text-slate-500 italic',
    string: 'text-sky-300',
    number: 'text-amber-400',
    keyword: 'text-cyber-lime font-bold',
    label: 'Midnight Theme',
    badge: 'border-[#adf500]/25 text-[#adf500]',
    accentColor: '#adf500',
    previewColors: ['#adf500', '#38bdf8']
  },
  dracula: {
    bg: 'bg-[#282a36]',
    text: 'text-[#f8f8f2]',
    comment: 'text-[#6272a4] italic',
    string: 'text-[#f1fa8c]',
    number: 'text-[#bd93f9]',
    keyword: 'text-[#ff79c6] font-bold',
    label: 'Dracula Theme',
    badge: 'border-[#ff79c6]/25 text-[#ff79c6]',
    accentColor: '#ff79c6',
    previewColors: ['#ff79c6', '#bd93f9']
  },
  solarized: {
    bg: 'bg-[#002b36]',
    text: 'text-[#93a1a1]',
    comment: 'text-[#586e75] italic',
    string: 'text-[#2aa198]',
    number: 'text-[#d33682]',
    keyword: 'text-[#268bd2] font-bold',
    label: 'Solarized Dark',
    badge: 'border-[#268bd2]/25 text-[#268bd2]',
    accentColor: '#268bd2',
    previewColors: ['#268bd2', '#2aa198']
  },
  cobalt: {
    bg: 'bg-[#001e3d]',
    text: 'text-[#e0f2fe]',
    comment: 'text-blue-400/50 italic',
    string: 'text-[#38bdf8]',
    number: 'text-[#93c5fd]',
    keyword: 'text-[#2563eb] font-semibold',
    label: 'Cobalt Blue',
    badge: 'border-blue-500/25 text-blue-400',
    accentColor: '#3b82f6',
    previewColors: ['#2563eb', '#38bdf8']
  }
};

export default function CodeEditor({
  id,
  files,
  onScanFile,
  onWriteFile,
  isLoadingReview,
  userEmail,
  isRealSupabase,
  onBugsResolved,
  onLinesRefactored,
  onAuditScoreUpdate
}: CodeEditorProps) {
  // Select first .cpp file if present, else .py
  const initialPath = files.find(f => f.path.endsWith('.cpp'))?.path || files[0]?.path || "";
  const [selectedPath, setSelectedPath] = useState<string>(initialPath);
  const [syntaxTheme, setSyntaxTheme] = useState<'midnight' | 'dracula' | 'solarized' | 'cobalt'>(() => {
    try {
      return (localStorage.getItem('pseudocuders_syntax_theme') as any) || 'midnight';
    } catch {
      return 'midnight';
    }
  });
  const [activeTab, setActiveTab] = useState<'editor' | 'scan' | 'rectify'>('editor');
  const [editedCode, setEditedCode] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [inspectedIssues, setInspectedIssues] = useState<BugReport[]>([]);
  const [lastReviewedFile, setLastReviewedFile] = useState<string>('');
  const [scanMessage, setScanMessage] = useState<string>('');

  // AI Auto-Rectification states
  const [isRectifying, setIsRectifying] = useState<boolean>(false);
  const [rectifiedSource, setRectifiedSource] = useState<string>('');
  const [rectifyExplanation, setRectifyExplanation] = useState<string>('');
  const [rectifiedSuccessfully, setRectifiedSuccessfully] = useState<boolean>(false);

  // Custom File Sandbox Creation states
  const [isCreatingFile, setIsCreatingFile] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('');
  const [newFileLang, setNewFileLang] = useState<string>('java');
  const [createError, setCreateError] = useState<string>('');
  const [importError, setImportError] = useState<string>('');
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);

  // Find & Replace state declarations
  const [isFindReplaceOpen, setIsFindReplaceOpen] = useState<boolean>(false);
  const [findQuery, setFindQuery] = useState<string>('');
  const [replaceQuery, setReplaceQuery] = useState<string>('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState<number>(-1);

  // Clipboard copy state
  const [copiedState, setCopiedState] = useState<boolean>(false);

  // File search quick-filter state
  const [fileSearch, setFileSearch] = useState<string>('');

  // AI Summary Report state
  const [summaryReport, setSummaryReport] = useState<string | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(false);
  const [summaryError, setSummaryError] = useState<string>('');
  
  // Helper to retrieve account-specific localStorage key
  const getLocalNotesKey = (email?: string) => {
    const sanitized = (email || 'anonymous').toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    return `pseudocuders_notes_v2_user_${sanitized}`;
  };

  // File-specific local workspace notes state
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saveSuccessTimer, setSaveSuccessTimer] = useState<boolean>(false);

  // User historical file revisions and backups states
  const [rightPanelTab, setRightPanelTab] = useState<'notes' | 'history'>('notes');
  const [historyList, setHistoryList] = useState<{ id: string; path: string; content: string; timestamp: string }[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);
  const [previewHistoryItem, setPreviewHistoryItem] = useState<{ path: string; content: string; timestamp: string } | null>(null);
  const [restoreSuccessPath, setRestoreSuccessPath] = useState<string>('');

  // Supabase Sync states
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'local' | 'error'>('local');
  const [syncError, setSyncError] = useState<string>('');
  const [showSqlInstructions, setShowSqlInstructions] = useState<boolean>(false);

  // Preferences synchronizer states & effects
  const [preferencesLoaded, setPreferencesLoaded] = useState<boolean>(false);

  // Load account-specific preferences from Supabase with Local Storage fallback
  React.useEffect(() => {
    const loadPreferences = async () => {
      let loadedPath = '';
      let loadedTab: 'editor' | 'scan' | 'rectify' = 'editor';
      const sanitizedEmail = (userEmail || 'anonymous').toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
      const storageKey = `pseudocuders_pref_v1_user_${sanitizedEmail}`;

      // 1. Check Local Storage first for instantaneous loading & zero flickers
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.selectedPath) {
            loadedPath = parsed.selectedPath;
          }
          if (parsed.activeTab) {
            loadedTab = parsed.activeTab;
          }
        }
      } catch (e) {}

      // 2. Fetch from Supabase live cloud coordinates if active
      if (isRealSupabase && supabase && userEmail) {
        try {
          const { data, error } = await supabase
            .from('workspace_preferences')
            .select('selected_file_path, active_tab')
            .eq('user_email', userEmail.toLowerCase().trim())
            .maybeSingle();

          if (!error && data) {
            if (data.selected_file_path) {
              loadedPath = data.selected_file_path;
            }
            if (data.active_tab) {
              loadedTab = data.active_tab as any;
            }
          }
        } catch (err) {
          console.error("Failed to load user preferences from Supabase:", err);
        }
      }

      // Apply loaded preferences
      if (loadedPath && files.some(f => f.path === loadedPath)) {
        setSelectedPath(loadedPath);
      } else if (files.length > 0) {
        const fallback = files.find(f => f.path.endsWith('.cpp'))?.path || files[0]?.path || "";
        setSelectedPath(fallback);
      }
      
      if (loadedTab) {
        setActiveTab(loadedTab);
      }

      setPreferencesLoaded(true);
    };

    if (files.length > 0) {
      loadPreferences();
    }
  }, [userEmail, isRealSupabase, files.length]);

  // Save account-specific preferences to Supabase and Local Storage when they change in real-time
  React.useEffect(() => {
    if (!preferencesLoaded || !userEmail) return;

    const sanitizedEmail = userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
    const storageKey = `pseudocuders_pref_v1_user_${sanitizedEmail}`;
    const prefObj = { selectedPath, activeTab };

    // 1. Immediately cache in local storage for fast client UI loops
    try {
      localStorage.setItem(storageKey, JSON.stringify(prefObj));
    } catch (e) {}

    // 2. Real-time background sync up to Supabase live nodes
    if (isRealSupabase && supabase) {
      const syncPrefs = async () => {
        try {
          await supabase
            .from('workspace_preferences')
            .upsert({
              user_email: userEmail.toLowerCase().trim(),
              selected_file_path: selectedPath,
              active_tab: activeTab,
              updated_at: new Date().toISOString()
            }, {
              onConflict: 'user_email'
            });
        } catch (err) {
          // Gracefully fail silently if preferences relation does not exist yet
        }
      };
      syncPrefs();
    }
  }, [selectedPath, activeTab, userEmail, isRealSupabase, preferencesLoaded]);

  const activeFile = files.find(f => f.path === selectedPath) || files[0];

  // Load account-specific notes from local storage when user logs in or switches
  React.useEffect(() => {
    try {
      const storageKey = getLocalNotesKey(userEmail);
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setNotes(JSON.parse(saved));
      } else {
        // Fallback to old generic storage to migration-assist if they were using it before
        const oldSaved = localStorage.getItem('pseudocuders_notes_v1');
        if (oldSaved) {
          const parsed = JSON.parse(oldSaved);
          setNotes(parsed);
          localStorage.setItem(storageKey, JSON.stringify(parsed));
        } else {
          setNotes({});
        }
      }
    } catch (e) {
      setNotes({});
    }
  }, [userEmail]);

  // Fetch note from Supabase on file selection with seamless local fallback
  React.useEffect(() => {
    const loadNoteFromSupabase = async () => {
      // Instantly load note from local storage first for high performance & instant responsiveness
      try {
        const storageKey = getLocalNotesKey(userEmail);
        const saved = localStorage.getItem(storageKey);
        if (saved && activeFile) {
          const parsed = JSON.parse(saved);
          if (parsed[activeFile.path] !== undefined) {
            setNotes(prev => ({ ...prev, [activeFile.path]: parsed[activeFile.path] }));
          }
        }
      } catch (e) {}

      if (!isRealSupabase || !supabase || !activeFile) {
        setSyncStatus('local');
        return;
      }
      
      try {
        setSyncStatus('syncing');
        const { data, error } = await supabase
          .from('workspace_notes')
          .select('content')
          .eq('user_email', userEmail || '')
          .eq('file_path', activeFile.path)
          .maybeSingle();

        if (error) {
          if (error.message?.includes('relation "workspace_notes" does not exist')) {
            // Auto handle with NO scary errors! Keep notes saved locally, and display neat local/active cloud state
            setSyncStatus('local');
            setSyncError('');
          } else {
            setSyncStatus('local'); // Fallback to local instead of blocking interface
            setSyncError(error.message);
          }
        } else {
          setSyncStatus('synced');
          setSyncError('');
          if (data && data.content !== undefined) {
            setNotes(prev => {
              const updated = { ...prev, [activeFile.path]: data.content };
              try {
                const storageKey = getLocalNotesKey(userEmail);
                localStorage.setItem(storageKey, JSON.stringify(updated));
              } catch (e) {}
              return updated;
            });
          }
        }
      } catch (err: any) {
        setSyncStatus('local');
      }
    };

    loadNoteFromSupabase();
  }, [selectedPath, isRealSupabase, userEmail, activeFile?.path]);

  // Fetch historical revisions list for logged-in user
  const fetchHistory = async () => {
    if (!isRealSupabase || !supabase || !userEmail) return;
    setIsLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('workspace_notes')
        .select('file_path, content, updated_at')
        .eq('user_email', userEmail.toLowerCase().trim())
        .like('file_path', 'history::%');

      if (!error && data) {
        const parsedList = data.map((item: any, idx: number) => {
          const parts = item.file_path.split('::');
          let filePath = 'unknown';
          let timestampStr = item.updated_at || new Date().toISOString();
          if (parts.length >= 3) {
            filePath = parts.slice(1, -1).join('::');
            timestampStr = parts[parts.length - 1];
          }
          return {
            id: `history-${idx}-${timestampStr}`,
            path: filePath,
            content: item.content || '',
            timestamp: timestampStr
          };
        });
        // Sort newest first
        parsedList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setHistoryList(parsedList);
      }
    } catch (err) {
      console.error("Failed to load user file backups:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  React.useEffect(() => {
    if (userEmail && isRealSupabase) {
      fetchHistory();
    }
  }, [rightPanelTab, userEmail, selectedPath]);

  const handleRestoreHistory = async (item: { path: string; content: string }) => {
    try {
      await onWriteFile(item.path, item.content);
      // Immediately reflect restored content in local active buffer if they are looking at it
      if (selectedPath === item.path) {
        setEditedCode(item.content);
      }
      setRestoreSuccessPath(item.path);
      setTimeout(() => setRestoreSuccessPath(''), 3000);
      // Refresh local history list
      fetchHistory();
    } catch (err) {
      console.error("Failed to restore revision backup:", err);
    }
  };

  const handleSaveNote = async (path: string, content: string) => {
    // 1. Immediately secure note in current user's local storage key
    let updated: Record<string, string> = {};
    setNotes(prev => {
      updated = { ...prev, [path]: content };
      try {
        const storageKey = getLocalNotesKey(userEmail);
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save note locally:', e);
      }
      return updated;
    });

    setSyncError('');
    setSaveSuccessTimer(true);
    setTimeout(() => setSaveSuccessTimer(false), 2000);

    // 2. Sync to Supabase Cloud model if configured
    if (isRealSupabase && supabase) {
      setSyncStatus('syncing');
      try {
        const { error } = await supabase
          .from('workspace_notes')
          .upsert({
            user_email: userEmail || '',
            file_path: path,
            content: content,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_email,file_path'
          });

        if (error) {
          if (error.message?.includes('relation "workspace_notes" does not exist')) {
            // Fallback gracefully and silently to local without disrupting user with SQL errors
            setSyncStatus('local'); 
          } else {
            setSyncStatus('error');
            setSyncError(error.message);
          }
        } else {
          setSyncStatus('synced');
        }
      } catch (err: any) {
        setSyncStatus('local');
      }
    } else {
      setSyncStatus('local');
    }
  };

  const handleCopyCode = async () => {
    const codeToCopy = isEditing ? editedCode : (activeFile?.content || '');
    if (!codeToCopy) return;
    try {
      await navigator.clipboard.writeText(codeToCopy);
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Helper to retrieve match start indices dynamically
  const getMatchesList = (query: string, text: string): number[] => {
    if (!query) return [];
    const indices: number[] = [];
    const lowerQuery = query.toLowerCase();
    const lowerText = text.toLowerCase();
    let idx = lowerText.indexOf(lowerQuery);
    while (idx !== -1) {
      indices.push(idx);
      idx = lowerText.indexOf(lowerQuery, idx + query.length || 1);
    }
    return indices;
  };

  const activeText = isEditing ? editedCode : (activeFile?.content || '');
  const matches = getMatchesList(findQuery, activeText);

  const handleNextMatch = () => {
    if (matches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev + 1) % matches.length);
  };

  const handlePrevMatch = () => {
    if (matches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev - 1 + matches.length) % matches.length);
  };

  const handleReplace = () => {
    if (!findQuery || matches.length === 0) return;
    
    // Ensure editing is enabled
    if (!isEditing) {
      setIsEditing(true);
    }

    const currentCode = isEditing ? editedCode : (activeFile?.content || '');
    const idxToUse = currentMatchIndex >= 0 && currentMatchIndex < matches.length ? currentMatchIndex : 0;
    const matchPos = matches[idxToUse];

    const before = currentCode.slice(0, matchPos);
    const after = currentCode.slice(matchPos + findQuery.length);
    const updated = before + replaceQuery + after;

    setEditedCode(updated);
    
    // Recompute next matches and safely adjust selection index
    const nextMatches = getMatchesList(findQuery, updated);
    if (nextMatches.length > 0) {
      setCurrentMatchIndex(Math.min(idxToUse, nextMatches.length - 1));
    } else {
      setCurrentMatchIndex(-1);
    }
  };

  const handleReplaceAll = () => {
    if (!findQuery) return;

    if (!isEditing) {
      setIsEditing(true);
    }

    const currentCode = isEditing ? editedCode : (activeFile?.content || '');
    const updated = currentCode.replaceAll(findQuery, replaceQuery);
    setEditedCode(updated);
    setCurrentMatchIndex(-1);
  };

  // Sync edits when file changes
  React.useEffect(() => {
    if (activeFile) {
      setEditedCode(activeFile.content);
      setIsEditing(false);
      setInspectedIssues([]);
      setScanMessage('');
      setRectifiedSource('');
      setRectifyExplanation('');
      setRectifiedSuccessfully(false);
      
      setSummaryReport(null);
      setSummaryError('');
      setIsLoadingSummary(false);
      
      // Reset Find & Replace panel on active file change context
      setIsFindReplaceOpen(false);
      setFindQuery('');
      setReplaceQuery('');
      setCurrentMatchIndex(-1);
    }
  }, [selectedPath, activeFile]);

  // Keep editedCode in sync if activeFile's content changes from background simulation
  React.useEffect(() => {
    if (activeFile && !isEditing) {
      setEditedCode(activeFile.content);
    }
  }, [activeFile?.content]);

  const handleSelectFile = (path: string) => {
    setSelectedPath(path);
  };

  const handleTriggerScan = async () => {
    if (!activeFile) return;
    try {
      setScanMessage('');
      const report = await onScanFile(activeFile.path);
      const rIssues = report.issues || [];
      setInspectedIssues(rIssues);
      setLastReviewedFile(activeFile.path);
      setActiveTab('scan');
      if (rIssues.length === 0) {
        setScanMessage('Code scan complete! Gemini reviewed this file and found zero high-severity anomalies.');
      }

      // Calculate active compliance score and trigger callback
      const critical = rIssues.filter(i => i.severity === 'critical').length;
      const high = rIssues.filter(i => i.severity === 'high').length;
      const medium = rIssues.filter(i => i.severity === 'medium').length;
      const low = rIssues.filter(i => i.severity === 'low').length;
      let score = 100 - (critical * 35 + high * 18 + medium * 10 + low * 4);
      score = Math.max(0, Math.min(100, score));
      if (onAuditScoreUpdate) {
        onAuditScoreUpdate(score);
      }

      // Reset any previous summary state of another file
      setSummaryReport(null);
      setSummaryError('');
      setIsLoadingSummary(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateAISummary = async () => {
    if (!activeFile || inspectedIssues.length === 0) return;
    setIsLoadingSummary(true);
    setSummaryError('');
    setSummaryReport(null);
    try {
      const response = await fetch('/api/agent/scan-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filePath: activeFile.path,
          email: userEmail,
          issues: inspectedIssues
        })
      });
      if (!response.ok) {
        throw new Error("Failed to generate scan summary");
      }
      const data = await response.json();
      setSummaryReport(data.summary || "No summary generated.");
    } catch (err: any) {
      console.error(err);
      setSummaryError(err?.message || "An unexpected error occurred while generating summary.");
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleSaveManual = async () => {
    if (!activeFile) return;
    await onWriteFile(activeFile.path, editedCode);
    setIsEditing(false);

    // Track lines manually refactored
    if (onLinesRefactored) {
      const lineCount = editedCode.split('\n').length;
      onLinesRefactored(lineCount);
    }
  };

  // Trigger Gemini-powered complete code rewrite & rectification!
  const handleTriggerRectify = async () => {
    if (!activeFile) return;
    setIsRectifying(true);
    setRectifiedSuccessfully(false);
    try {
      // First save current edited buffer to ensure Gemini receives any manual tweaks
      if (isEditing) {
        await onWriteFile(activeFile.path, editedCode);
        setIsEditing(false);
      }

      const response = await fetch('/api/agent/rectify-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filePath: activeFile.path, email: userEmail })
      });
      
      if (!response.ok) {
        throw new Error("Rectification failed");
      }

      const data = await response.json();
      setRectifiedSource(data.rectifiedContent);
      setRectifyExplanation(data.explanation);
      setActiveTab('rectify');
    } catch (err) {
      console.error("Failed to run code AI rectification:", err);
    } finally {
      setIsRectifying(false);
    }
  };

  // Apply the rectified AI patch directly into the source area
  const handleApplyRectifiedPatch = async () => {
    if (!activeFile || !rectifiedSource) return;
    await onWriteFile(activeFile.path, rectifiedSource);
    setEditedCode(rectifiedSource);
    setRectifiedSuccessfully(true);

    // Calculate dynamic session metrics updates
    const resolvedBugsCount = inspectedIssues.length || 1;
    const refactoredLinesCount = rectifiedSource.split('\n').length;

    // Clear issues since it's now fully rectified!
    setInspectedIssues([]);

    if (onBugsResolved) {
      onBugsResolved(resolvedBugsCount);
    }
    if (onLinesRefactored) {
      onLinesRefactored(refactoredLinesCount);
    }
    if (onAuditScoreUpdate) {
      onAuditScoreUpdate(100); // 100% compliance after AI patch!
    }

    setTimeout(() => {
      setRectifiedSuccessfully(false);
      setActiveTab('editor');
    }, 1500);
  };

  // Create custom file scratchpad in memory
  const handleCreateSandboxFile = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    const cleanName = newFileName.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (!cleanName) {
      setCreateError('Invalid filename');
      return;
    }

    const fullPath = `${cleanName}.${newFileLang}`;
    
    // Check if duplicate exists
    if (files.some(f => f.path.toLowerCase() === fullPath.toLowerCase())) {
      setCreateError('File already exists in workspace!');
      return;
    }

    const startingTemplate = getTemplateForExtension(newFileLang);

    await onWriteFile(fullPath, startingTemplate);
    setSelectedPath(fullPath);
    setIsCreatingFile(false);
    setNewFileName('');
    setIsEditing(true);
  };

  // Direct file importing handler with extension validation
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    const allowedExtensions = ['java', 'js', 'ts', 'cpp', 'cc', 'h', 'hpp', 'py', 'go', 'rs', 'cs', 'sql', 'html', 'css', 'php', 'rb', 'jsx', 'tsx', 'c'];

    if (!allowedExtensions.includes(ext)) {
      setImportError(`Invalid file format ".${ext}". Please import code files of supported formats (Java, JS, TS, Python, Go, Rust, C#, SQL, HTML, CSS, PHP, Ruby).`);
      e.target.value = ''; // Reset input selection
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        const fullPath = fileName;
        // Check if file name duplicate exists
        if (files.some(f => f.path.toLowerCase() === fullPath.toLowerCase())) {
          setImportError(`File "${fullPath}" already exists in the workspace!`);
          e.target.value = '';
          return;
        }

        await onWriteFile(fullPath, content);
        setSelectedPath(fullPath);
        setIsEditing(false);
      }
    };
    reader.onerror = () => {
      setImportError('Failed to read and import file contents.');
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input selection
  };

  // Zip export handler to pack all current files into a client-downloaded archive
  const handleExportZip = async () => {
    try {
      if (!files || files.length === 0) {
        return;
      }
      
      const zip = new JSZip();
      
      // Pack files in the zip
      files.forEach((file) => {
        zip.file(file.path, file.content);
      });
      
      // Generate ZIP blob
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      // Format file name based on username/email if present, default to workspace
      const filePrefix = userEmail ? userEmail.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_') : 'sandbox';
      link.download = `pseudocuders_${filePrefix}_src.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate and download ZIP workspace archive:", err);
    }
  };

  // Generate and download a highly structured PDF document of the AI audit report and rectified code
  const handleDownloadPDFReport = () => {
    if (!activeFile) return;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Outer Background theme coordinates
    doc.setFillColor(15, 17, 21);
    doc.rect(0, 0, 210, 297, "F");

    // Decorative cyber corner lines / headers
    doc.setDrawColor(173, 245, 0); // #adf500
    doc.setLineWidth(1.5);
    doc.line(10, 10, 35, 10);
    doc.line(10, 10, 10, 35);
    doc.line(200, 287, 175, 287);
    doc.line(200, 287, 200, 262);

    // Document Title Frame
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text("PseudoCuders AI", 15, 25);
    
    doc.setFontSize(10);
    doc.setTextColor(173, 245, 0);
    doc.text("AUTONOMOUS SECURITY & INTERACTIVE AUDITING PLATFORM", 15, 31);

    doc.setDrawColor(255, 255, 255, 0.08);
    doc.setLineWidth(0.5);
    doc.line(15, 35, 195, 35);

    // Meta Settings
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(160, 170, 180);
    doc.text(`Target File: ${activeFile.path}`, 15, 43);
    doc.text(`Report Date: ${new Date().toLocaleString()}`, 15, 48);
    doc.text(`Makers: Harsh, Khush & Naiya`, 15, 53);

    // Calculate Audit compliance index
    const critical = inspectedIssues.filter(i => i.severity === 'critical').length;
    const high = inspectedIssues.filter(i => i.severity === 'high').length;
    const medium = inspectedIssues.filter(i => i.severity === 'medium').length;
    const low = inspectedIssues.filter(i => i.severity === 'low').length;
    
    let score = 100 - (critical * 35 + high * 18 + medium * 10 + low * 4);
    score = Math.max(0, Math.min(100, score));

    doc.setFillColor(23, 27, 34);
    doc.roundedRect(15, 58, 180, 28, 3, 3, "F");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(173, 245, 0);
    doc.text(`COMPLIANCE RATIO STATE: ${score}%`, 22, 67);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(215, 220, 225);
    doc.text(`Detections: Critical (${critical}) | High (${high}) | Medium (${medium}) | Low (${low})`, 22, 73);
    doc.text(`Quality Integrity Grade: ${score >= 90 ? 'SECURE' : score >= 75 ? 'STABLE' : score >= 50 ? 'CAUTION' : 'HIGH THREAT'}`, 22, 79);

    // Section 1: Issues
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text("EXECUTIVE ANOMALY SCAN LOGS SUMMARY", 15, 95);
    doc.line(15, 98, 195, 98);

    let yOffset = 105;
    if (inspectedIssues.length === 0) {
      doc.setFont("Helvetica", "italic");
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text("No active logical bugs, style smells, or memory vulnerabilities were found in this source code. File is highly compliant.", 15, yOffset);
      yOffset += 12;
    } else {
      inspectedIssues.forEach((issue, idx) => {
        if (yOffset > 265) {
          doc.addPage();
          doc.setFillColor(15, 17, 21);
          doc.rect(0, 0, 210, 297, "F");
          yOffset = 25;
        }

        doc.setFillColor(23, 27, 34);
        doc.roundedRect(15, yOffset - 4, 180, 25, 2, 2, "F");

        doc.setFont("Helvetica", "bold");
        doc.setFontSize(9.5);
        if (issue.severity === 'critical' || issue.severity === 'high') {
          doc.setTextColor(255, 100, 100);
        } else {
          doc.setTextColor(230, 230, 100);
        }
        doc.text(`[${issue.severity.toUpperCase()}] Line ${issue.line} (Confidence: ${issue.confidence}%) - ${issue.category.toUpperCase()}`, 19, yOffset + 2);

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(210, 215, 220);
        
        const wrappedExp = doc.splitTextToSize(issue.explanation, 172);
        doc.text(wrappedExp, 19, yOffset + 7);
        yOffset += 12 + wrappedExp.length * 3.8;
      });
    }

    // New Page for Source Codes
    doc.addPage();
    doc.setFillColor(15, 17, 21);
    doc.rect(0, 0, 210, 297, "F");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text("RECTIFIED RESOLVENT SOURCE SOLUTION CODE", 15, 22);
    
    doc.setFontSize(9);
    doc.setTextColor(173, 245, 0);
    doc.text("SELF-HEALED STANDARDS DIRECTIVE (PSEUDOCUDERS AI COMPLIANT PLATFORM)", 15, 27);
    doc.line(15, 30, 195, 30);

    doc.setFillColor(8, 10, 12);
    doc.rect(15, 35, 180, 240, "F");

    doc.setFont("Courier", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(173, 245, 0);

    const healedCode = rectifiedSource || activeFile.content;
    const wrappedCode = doc.splitTextToSize(healedCode, 172);
    
    let codeY = 41;
    for (let i = 0; i < wrappedCode.length; i++) {
      if (codeY > 265) {
        doc.addPage();
        doc.setFillColor(15, 17, 21);
        doc.rect(0, 0, 210, 297, "F");
        
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(255, 255, 255);
        doc.text("RECTIFIED RESOLVENT SOURCE CODE (CONTINUED)", 15, 22);
        doc.line(15, 25, 195, 25);

        doc.setFillColor(8, 10, 12);
        doc.rect(15, 30, 180, 245, "F");
        
        doc.setFont("Courier", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(173, 245, 0);
        codeY = 36;
      }
      doc.text(wrappedCode[i], 19, codeY);
      codeY += 3.3;
    }

    doc.save(`PseudoCuders_Security_Audit_${activeFile.path.replace(/\.[^/.]+$/, "")}.pdf`);
  };

  // A clean, beautiful key-value custom markdown parser for summaries
  const renderSummaryMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');
    return (
      <div className="space-y-4 text-xs font-sans text-slate-300 leading-relaxed select-text p-1">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={idx} className="h-2" />;

          // Headers
          if (trimmed.startsWith('# ')) {
            return (
              <h2 key={idx} className="text-sm font-mono font-extrabold text-white uppercase tracking-wider border-b border-white/10 pb-2 pt-2 flex items-center gap-2">
                {trimmed.replace('# ', '')}
              </h2>
            );
          }
          if (trimmed.startsWith('## ')) {
            return (
              <h3 key={idx} className="text-[11.5px] font-mono font-bold text-cyber-lime uppercase tracking-widest pt-3 flex items-center gap-1.5">
                {trimmed.replace('## ', '')}
              </h3>
            );
          }
          if (trimmed.startsWith('### ')) {
            return (
              <h4 key={idx} className="text-[11px] font-mono font-semibold text-white/95 uppercase tracking-wide pt-1">
                {trimmed.replace('### ', '')}
              </h4>
            );
          }
          
          // Horizontal Rule
          if (trimmed === '---') {
            return <hr key={idx} className="border-white/5 my-4" />;
          }

          // Bullet List or Normal Paragraph
          let isBullet = false;
          let content = trimmed;
          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            isBullet = true;
            content = trimmed.slice(2);
          }

          // Format internal tokens: bold (**bold**), code (`code`)
          const formatText = (input: string) => {
            const parts: React.ReactNode[] = [];
            let lastIdx = 0;
            const tokenRegex = /(\*\*([^*]+)\*\*|`([^`]+)`)/g;
            let match;
            let key = 0;
            while ((match = tokenRegex.exec(input)) !== null) {
              const start = match.index;
              if (start > lastIdx) {
                parts.push(<span key={key++}>{input.substring(lastIdx, start)}</span>);
              }
              if (match[2]) {
                parts.push(<strong key={key++} className="font-semibold text-white font-mono text-[10.5px]">{match[2]}</strong>);
              } else if (match[3]) {
                parts.push(<code key={key++} className="px-1.5 py-0.5 rounded bg-black/45 border border-white/10 text-cyber-lime font-mono text-[10px]">{match[3]}</code>);
              }
              lastIdx = tokenRegex.lastIndex;
            }
            if (lastIdx < input.length) {
              parts.push(<span key={key++}>{input.substring(lastIdx)}</span>);
            }
            return parts.length > 0 ? parts : input;
          };

          if (isBullet) {
            return (
              <div key={idx} className="flex gap-2 pl-2">
                <span className="text-cyber-lime font-mono mt-0.5">•</span>
                <span className="flex-1 text-[11px] font-mono leading-relaxed text-slate-350">{formatText(content)}</span>
              </div>
            );
          } else {
            return (
              <p key={idx} className="text-[11px] font-mono text-slate-400 select-text leading-relaxed">
                {formatText(content)}
              </p>
            );
          }
        })}
      </div>
    );
  };

  // Helper to resolve the correct Prism grammar based on the current active file path
  const getGrammarAndLang = (filePath: string) => {
    const ext = filePath.split('.').pop()?.toLowerCase() || 'js';
    switch (ext) {
      case 'java':
        return { lang: 'java', grammar: Prism.languages.java };
      case 'py':
        return { lang: 'python', grammar: Prism.languages.python };
      case 'js':
      case 'jsx':
        return { lang: 'javascript', grammar: Prism.languages.javascript };
      case 'ts':
      case 'tsx':
        return { lang: 'typescript', grammar: Prism.languages.typescript || Prism.languages.javascript };
      case 'cpp':
      case 'cc':
      case 'hpp':
        return { lang: 'cpp', grammar: Prism.languages.cpp || Prism.languages.clike };
      case 'c':
      case 'h':
        return { lang: 'c', grammar: Prism.languages.c || Prism.languages.clike };
      case 'cs':
        return { lang: 'csharp', grammar: Prism.languages.csharp || Prism.languages.clike };
      case 'go':
        return { lang: 'go', grammar: Prism.languages.go };
      case 'rs':
        return { lang: 'rust', grammar: Prism.languages.rust };
      case 'sql':
        return { lang: 'sql', grammar: Prism.languages.sql };
      case 'html':
        return { lang: 'html', grammar: Prism.languages.markup };
      case 'css':
        return { lang: 'css', grammar: Prism.languages.css };
      case 'php':
        return { lang: 'php', grammar: Prism.languages.php || Prism.languages.markup };
      case 'rb':
        return { lang: 'ruby', grammar: Prism.languages.ruby };
      default:
        return { lang: 'clike', grammar: Prism.languages.clike };
    }
  };

  // Helper to dynamically build CSS custom token properties matching current syntax theme
  const getThemeCssVariables = () => {
    if (syntaxTheme === 'dracula') {
      return {
        '--prism-comment': '#6272a4',
        '--prism-punctuation': '#f8f8f2',
        '--prism-number': '#bd93f9',
        '--prism-string': '#f1fa8c',
        '--prism-keyword': '#ff79c6',
        '--prism-operator': '#ff79c6',
        '--prism-function': '#50fa7b',
        '--prism-variable': '#8be9fd',
      } as React.CSSProperties;
    } else if (syntaxTheme === 'solarized') {
      return {
        '--prism-comment': '#586e75',
        '--prism-punctuation': '#93a1a1',
        '--prism-number': '#d33682',
        '--prism-string': '#2aa198',
        '--prism-keyword': '#268bd2',
        '--prism-operator': '#859900',
        '--prism-function': '#b58900',
        '--prism-variable': '#268bd2',
      } as React.CSSProperties;
    } else {
      // Midnight theme
      return {
        '--prism-comment': '#64748b',
        '--prism-punctuation': '#94a3b8',
        '--prism-number': '#f59e0b',
        '--prism-string': '#38bdf8',
        '--prism-keyword': '#adf500',
        '--prism-operator': '#cbd5e1',
        '--prism-function': '#adf500',
        '--prism-variable': '#f8fafc',
      } as React.CSSProperties;
    }
  };

  // Syntax highlighting for any language codes without tag corruption
  const renderFormattedLines = (codeStr: string) => {
    if (!codeStr) return <div className="text-slate-500 font-mono text-xs">/* No Code entered yet. Type or paste your code */</div>;
    const currentStyledTheme = SYNTAX_THEMES[syntaxTheme];
    const { lang, grammar } = getGrammarAndLang(selectedPath || 'code.js');
    const lines = codeStr.split('\n');

    return lines.map((line, idx) => {
      let rendered = '';
      if (line.trim() === '') {
        rendered = ' ';
      } else {
        try {
          rendered = Prism.highlight(line, grammar, lang);
        } catch (e) {
          // Fallback to safety escape
          rendered = line
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        }
      }

      return (
        <div key={idx} className="flex hover:bg-white/[0.02] py-0.5 font-mono text-[11px] leading-relaxed">
          <span className="w-10 text-right pr-4 text-slate-600 select-none border-r border-white/5 mr-4 text-[10px]">
            {idx + 1}
          </span>
          <span 
            className={`${currentStyledTheme.text} flex-1 whitespace-pre`}
            dangerouslySetInnerHTML={{ __html: rendered }}
          />
        </div>
      );
    });
  };

  return (
    <div id={id} className="grid grid-cols-1 xl:grid-cols-5 gap-6">
      
      {/* File Sidebar */}
      <div className="xl:col-span-1 border border-white/10 rounded-2xl bg-[#090b0e] p-4 flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/5 pb-2">
          <div>
            <h4 className="text-white font-mono font-bold text-xs tracking-wider uppercase flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyber-lime" />
              Source Sandbox
            </h4>
            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Select any code file to rectify.</p>
          </div>
          
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setIsCreatingFile(!isCreatingFile)}
              className="p-1 px-1.5 rounded-lg bg-cyber-lime/10 border border-cyber-lime/20 text-cyber-lime hover:bg-cyber-lime/20 font-mono text-[9px] font-bold uppercase transition flex items-center gap-0.5 cursor-pointer"
              title="Create an empty sandbox file"
            >
              <Plus className="w-2.5 h-2.5" />
              New
            </button>
            <label
              htmlFor="imported-file-selector"
              className="p-1 px-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white font-mono text-[9px] font-bold uppercase transition flex items-center gap-0.5 cursor-pointer shrink-0"
              title="Import local code file"
            >
              <Download className="w-2.5 h-2.5 rotate-180 text-cyber-lime" />
              Import
            </label>
            <input 
              type="file" 
              id="imported-file-selector" 
              className="hidden" 
              onChange={handleImportFile}
              accept=".java,.js,.ts,.cpp,.cc,.h,.hpp,.py,.go,.rs,.cs,.sql,.html,.css,.php,.rb,.jsx,.tsx,.c"
            />
            <button
              onClick={handleExportZip}
              className="p-1 px-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white font-mono text-[9px] font-bold uppercase transition flex items-center gap-0.5 cursor-pointer shrink-0"
              title="Export all workspace files as a ZIP archive"
            >
              <Archive className="w-2.5 h-2.5 text-cyber-lime" />
              Export
            </button>
          </div>
        </div>

        {/* Import Error Banner */}
        {importError && (
          <div className="bg-rose-500/10 border border-rose-500/25 p-2.5 rounded-xl flex items-start gap-2 text-rose-350 text-[10px] font-sans leading-normal relative animate-fadeIn">
            <div className="flex-1">
              <span className="font-bold text-rose-400 block uppercase text-[8px] font-mono tracking-wider mb-0.5">⚠️ Import Rejected</span>
              {importError}
            </div>
            <button 
              type="button" 
              onClick={() => setImportError('')}
              className="text-slate-400 hover:text-white shrink-0 cursor-pointer p-0.5 rounded hover:bg-white/5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Creation Form */}
        {isCreatingFile && (
          <form onSubmit={handleCreateSandboxFile} className="bg-white/[0.03] p-3 rounded-xl border border-cyber-lime/20 space-y-2 mt-1">
            <div className="flex items-center justify-between text-[10px] text-slate-300 font-mono">
              <span className="uppercase font-bold text-cyber-lime">Create Scratchpad</span>
              <button type="button" onClick={() => setIsCreatingFile(false)}>
                <X className="w-3.5 h-3.5 hover:text-white" />
              </button>
            </div>
            
            <div className="space-y-1.5 text-xs">
              <input 
                type="text" 
                placeholder="filename_here"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                className="w-full bg-[#050506] border border-white/10 p-1.5 py-1 text-xs text-white rounded font-mono focus:outline-none focus:border-cyber-lime/30"
                autoFocus
              />
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400 font-mono tracking-wider block">Language</label>
                <select
                  value={newFileLang}
                  onChange={(e) => setNewFileLang(e.target.value)}
                  className="w-full bg-[#050506] border border-white/10 p-1 text-xs text-slate-300 rounded font-mono focus:outline-none focus:border-cyber-lime/30 cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value} className="bg-[#090b0e] text-slate-200">
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {createError && (
              <p className="text-[10px] text-rose-400 font-mono">{createError}</p>
            )}

            <button 
              type="submit"
              className="w-full p-1.5 bg-cyber-lime text-black rounded font-mono font-bold text-[10px] uppercase tracking-wider cursor-pointer hover:opacity-90 transition"
            >
              Add Playground File
            </button>
          </form>
        )}

        {/* Quick-Filter Search Bar */}
        <div className="relative mt-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input
            type="text"
            placeholder="Search files..."
            value={fileSearch}
            onChange={(e) => setFileSearch(e.target.value)}
            className="w-full bg-[#050608] border border-white/10 rounded-xl pl-9 pr-8 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyber-lime transition duration-200"
          />
          {fileSearch && (
            <button
              type="button"
              onClick={() => setFileSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Files Selection list */}
        <div className="flex flex-col gap-1.5 mt-1 overflow-y-auto max-h-[250px] scrollbar-none">
          {(() => {
            const filteredFiles = files.filter((file) =>
              file.path.toLowerCase().includes(fileSearch.toLowerCase())
            );

            if (filteredFiles.length === 0) {
              return (
                <div className="text-center py-6 border border-dashed border-white/5 rounded-xl bg-white/[0.01]">
                  <p className="text-[10px] font-mono text-slate-550">No match found.</p>
                </div>
              );
            }

            return filteredFiles.map((file) => {
              const isActive = file.path === selectedPath;
              const meta = getFileMeta(file.path);
              return (
                <button
                  key={file.path}
                  onClick={() => handleSelectFile(file.path)}
                  className={`w-full p-2 rounded-xl cursor-pointer text-left font-mono text-[11px] flex items-center justify-between border transition-all duration-200
                    ${isActive 
                      ? 'bg-cyber-lime/15 text-cyber-lime border-cyber-lime/30 shadow-md shadow-cyber-lime/5' 
                      : 'bg-white/[0.02] hover:bg-white/[0.06] text-slate-400 border-white/10'
                    }
                  `}
                >
                  <div className="flex items-center gap-2 overflow-hidden mr-1">
                    <span className="text-[13px] shrink-0" role="img" aria-label="file-icon">{meta.icon}</span>
                    <span className="truncate">{file.path}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[8px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded uppercase border whitespace-nowrap
                      ${isActive 
                        ? 'bg-cyber-lime/20 text-cyber-lime border-cyber-lime/30' 
                        : 'bg-white/5 text-slate-400 border-white/10'
                      }
                    `}>
                      {meta.langKey}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </div>
                </button>
              );
            });
          })()}
        </div>


      </div>

      {/* Editor & AI Workspace Area */}
      <div className="xl:col-span-3 border border-white/10 bg-[#090b0e] rounded-2xl flex flex-col overflow-hidden h-[540px]">
        {/* Workspace Top Navigation Header */}
        <div className="bg-[#0b0e12] px-5 py-3 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 relative">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[12px] font-mono font-bold text-white tracking-widest uppercase">
              {activeFile ? activeFile.path : "sandbox_workspace"}
            </span>
            <span className="text-[9px] font-mono bg-white/5 border border-white/10 text-cyber-lime px-2.5 py-0.5 rounded font-bold uppercase tracking-widest">
              {activeFile ? getFileMeta(activeFile.path).badge : "sandbox script"}
            </span>
            {activeTab === 'editor' && activeFile && (
              <button
                onClick={() => {
                  const goingOpen = !isFindReplaceOpen;
                  setIsFindReplaceOpen(goingOpen);
                  if (goingOpen) {
                    setCurrentMatchIndex(matches.length > 0 ? 0 : -1);
                  }
                }}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase font-mono tracking-wider rounded cursor-pointer border transition-all duration-150 ${
                  isFindReplaceOpen 
                    ? 'bg-[#adf500]/20 text-[#adf500] border-[#adf500]/40' 
                    : 'bg-white/5 text-slate-450 border-white/10 hover:bg-white/10 hover:text-slate-305'
                }`}
              >
                <Search className="w-2.5 h-2.5 shrink-0 text-cyber-lime" />
                Find &amp; Replace
              </button>
            )}
            {activeFile && (
              <button
                onClick={handleCopyCode}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase font-mono tracking-wider rounded cursor-pointer border transition-all duration-150 bg-white/5 border-white/10 ${
                  copiedState 
                    ? 'bg-cyber-lime/20 text-cyber-lime border-cyber-lime/40' 
                    : 'text-slate-450 hover:bg-white/10 hover:text-slate-200'
                }`}
                title="Copy current viewed file contents to clipboard"
              >
                {copiedState ? (
                  <>
                    <Check className="w-2.5 h-2.5 shrink-0 text-cyber-lime animate-bounce" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-2.5 h-2.5 shrink-0 text-cyber-lime" />
                    <span>Copy Page</span>
                  </>
                )}
              </button>
            )}

            {/* Syntax Highlighting Theme Configuration Panel */}
            <div className="relative">
              <button
                onClick={() => setIsConfigOpen(!isConfigOpen)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase font-mono tracking-wider rounded cursor-pointer border transition-all duration-150 ${
                  isConfigOpen 
                    ? 'bg-cyber-lime/20 text-cyber-lime border-cyber-lime/40 font-bold' 
                    : 'bg-white/5 text-slate-455 border-white/10 hover:bg-white/10 hover:text-slate-200'
                }`}
                title="Choose Syntax Highlights color palette (Midnight, Dracula, Solarized)"
              >
                <Settings className={`w-2.5 h-2.5 shrink-0 text-cyber-lime ${isConfigOpen ? 'animate-spin' : ''}`} />
                <span>Theme: {SYNTAX_THEMES[syntaxTheme].label}</span>
              </button>

              {isConfigOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-[#090b0e] border border-white/10 rounded-xl shadow-2xl p-4 z-50 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
                    <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5 text-cyber-lime" />
                      Visual Editor Settings
                    </span>
                    <button 
                      type="button"
                      onClick={() => setIsConfigOpen(false)}
                      className="text-slate-500 hover:text-white cursor-pointer p-0.5 rounded hover:bg-white/5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block mb-2">Syntax Highlighting Theme</label>
                      <div className="grid grid-cols-1 gap-2">
                        {Object.entries(SYNTAX_THEMES).map(([themeKey, config]) => {
                          const isActive = syntaxTheme === themeKey;
                          return (
                            <button
                              key={themeKey}
                              type="button"
                              onClick={() => {
                                setSyntaxTheme(themeKey as any);
                                try {
                                  localStorage.setItem('pseudocuders_syntax_theme', themeKey);
                                } catch (e) {}
                              }}
                              className={`w-full text-left p-2.5 rounded-lg border font-mono text-xs transition duration-200 cursor-pointer flex items-center justify-between ${
                                isActive 
                                  ? 'bg-cyber-lime/10 text-cyber-lime border-cyber-lime/30 shadow-sm shadow-cyber-lime/5' 
                                  : 'bg-white/[0.02] hover:bg-white/[0.06] text-slate-300 border-white/5'
                              }`}
                            >
                              <div className="flex flex-col gap-0.5">
                                <span className="font-bold text-[11px] text-white">{config.label}</span>
                                <span className="text-[9px] text-slate-400 leading-normal text-left">
                                  {themeKey === 'midnight' && 'High-contrast dark slate & cyber-lime'}
                                  {themeKey === 'dracula' && 'The classical soft purple pastel palette'}
                                  {themeKey === 'solarized' && 'Elegant solarized dark teal contrast'}
                                  {themeKey === 'cobalt' && 'Stunning deep cobalt blue aesthetics'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                <div className="flex gap-0.5 bg-black/40 p-1 rounded border border-white/5">
                                  {config.previewColors.map((color, colorIdx) => (
                                    <span key={colorIdx} className="w-2.5 h-2.5 rounded-full block" style={{backgroundColor: color}} />
                                  ))}
                                </div>
                                {isActive && <Check className="w-3.5 h-3.5 text-cyber-lime ml-1" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white/[0.02] border border-white/5 p-2.5 rounded-lg text-[9px] font-mono text-slate-400 leading-normal">
                      🛡️ <strong className="text-cyber-lime">Persistence loaded.</strong> Your selected theme preference will be saved locally for all future workspace diagnostic sessions.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-all duration-200
                ${activeTab === 'editor' ? 'bg-cyber-lime text-black' : 'text-slate-400 hover:text-slate-200'}
              `}
            >
              Source
            </button>
            <button
              onClick={() => setActiveTab('scan')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-all duration-200 flex items-center gap-1.5
                ${activeTab === 'scan' ? 'bg-cyber-lime/10 text-cyber-lime border border-cyber-lime/20' : 'text-slate-400 hover:text-slate-200'}
              `}
            >
              Analyze Scan
            </button>
            <button
              onClick={() => setActiveTab('rectify')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-all duration-200 flex items-center gap-1.5
                ${activeTab === 'rectify' ? 'bg-cyber-lime/25 text-cyber-lime border border-cyber-lime/40 animate-pulse' : 'text-slate-400 hover:text-cyber-lime'}
              `}
            >
              <Sparkle className="w-3.5 h-3.5 text-cyber-lime" />
              AI Rectification
            </button>
          </div>

          {/* Animated cyber-lime progress bar activates during file scans and refactoring */}
          {(isLoadingReview || isRectifying) && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-lime/10 overflow-hidden">
              <div id="loading-scan-progress" className="animate-indeterminate-progress" />
            </div>
          )}
        </div>

        {/* Dynamic Display Panel */}
        <div className="flex-1 min-h-0 bg-black/10 p-5 flex flex-col overflow-y-auto">
          {activeTab === 'editor' && (
            <div className="flex-1 flex flex-col gap-3.5 h-full min-h-0">
              {isFindReplaceOpen && (
                <div role="search" className="bg-[#0b0e12] border border-[#adf500]/20 rounded-xl p-3 flex flex-col gap-2.5 shrink-0 transition-all duration-300 shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-1.5">
                    <span className="text-[10px] font-mono font-bold text-cyber-lime uppercase tracking-wider flex items-center gap-1.5">
                      <Search className="w-3.5 h-3.5 text-cyber-lime" />
                      Find &amp; Replace Tools
                    </span>
                    <button
                      onClick={() => setIsFindReplaceOpen(false)}
                      className="p-1 text-slate-500 hover:text-slate-350 bg-white/5 hover:bg-white/10 rounded-md cursor-pointer transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    {/* Find Input Column */}
                    <div className="flex-1 min-w-[200px]">
                      <div className="relative">
                        <input
                          type="text"
                          value={findQuery}
                          onChange={(e) => {
                            setFindQuery(e.target.value);
                            setCurrentMatchIndex(e.target.value ? 0 : -1);
                          }}
                          placeholder="Find text..."
                          className="w-full bg-[#050506]/90 border border-white/10 rounded-lg p-2 pl-8 pr-20 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-[#adf500]/40 focus:ring-1 focus:ring-cyber-lime/10"
                        />
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                          {matches.length > 0 ? (
                            <span>{currentMatchIndex + 1}/{matches.length} matches</span>
                          ) : (
                            <span className="text-slate-500">No matches</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Navigation buttons */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={handlePrevMatch}
                        disabled={matches.length === 0}
                        className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent rounded-lg cursor-pointer transition-colors"
                        title="Prev Match"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleNextMatch}
                        disabled={matches.length === 0}
                        className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent rounded-lg cursor-pointer transition-colors"
                        title="Next Match"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Replace Input Column */}
                    <div className="flex-1 min-w-[200px]">
                      <div className="relative">
                        <input
                          type="text"
                          value={replaceQuery}
                          onChange={(e) => setReplaceQuery(e.target.value)}
                          placeholder="Replace with..."
                          className="w-full bg-[#050506]/90 border border-white/10 rounded-lg p-2 pl-8 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-[#adf500]/40 focus:ring-1 focus:ring-cyber-lime/10"
                        />
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={handleReplace}
                        disabled={matches.length === 0}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-350 hover:text-cyber-lime hover:border-cyber-lime/30 disabled:opacity-30 disabled:hover:text-slate-350 disabled:hover:border-white/10 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-colors"
                        title="Replace highlighted match"
                      >
                        Replace
                      </button>
                      <button
                        onClick={handleReplaceAll}
                        disabled={!findQuery}
                        className="px-3 py-1.5 bg-cyber-lime/15 hover:bg-cyber-lime/25 border border-cyber-lime/20 hover:border-cyber-lime/40 text-cyber-lime disabled:opacity-35 disabled:hover:bg-cyber-lime/15 disabled:hover:border-cyber-lime/20 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-colors"
                        title="Replace all matching text throughout file"
                      >
                        Replace All
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex-1 min-h-0 relative">
                {isEditing ? (
                  <textarea
                    value={editedCode}
                    onChange={(e) => setEditedCode(e.target.value)}
                    placeholder="/* Paste or type your buggy programming code here of any language (Java, JavaScript, TypeScript, C++, Python, Rust, Go, SQL, HTML, PHP, Ruby, etc.) */"
                    className={`w-full h-full min-h-[300px] ${SYNTAX_THEMES[syntaxTheme].bg} ${SYNTAX_THEMES[syntaxTheme].text} font-mono text-[11px] p-5 rounded-xl border border-white/10 focus:outline-none focus:border-white/20 focus:ring-1 focus:ring-white/10 resize-none leading-relaxed transition-all duration-250`}
                  />
                ) : (
                  <div 
                    style={getThemeCssVariables()}
                    className={`w-full h-full min-h-[300px] overflow-auto select-text selection:bg-white/10 rounded-xl border border-white/10 ${SYNTAX_THEMES[syntaxTheme].bg} ${SYNTAX_THEMES[syntaxTheme].text} p-5 transition-all duration-250`}
                  >
                    {activeFile ? renderFormattedLines(activeFile.content) : null}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'scan' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <h5 className="text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyber-lime animate-pulse" />
                  Gemini Agent Security & Integrity Diagnostic Logs
                </h5>
                <span className="text-[10px] font-mono text-slate-500">
                  REF: {lastReviewedFile === selectedPath ? 'SYNCED' : 'UNSCANNED'}
                </span>
              </div>

              {isLoadingReview ? (
                <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-4">
                  <RefreshCw className="w-9 h-9 text-cyber-lime animate-spin" />
                  <p className="text-xs font-mono text-cyber-lime font-bold uppercase tracking-wider animate-pulse">Running Gemini syntax & vuln inspections...</p>
                </div>
              ) : inspectedIssues.length > 0 ? (
                <div className="space-y-5">
                  {/* DYNAMIC METRIC CHARTS & PDF GENERATOR BUTTON PANEL */}
                  {(() => {
                    const critCount = inspectedIssues.filter(i => i.severity === 'critical').length;
                    const hgCount = inspectedIssues.filter(i => i.severity === 'high').length;
                    const medCount = inspectedIssues.filter(i => i.severity === 'medium').length;
                    const lwCount = inspectedIssues.filter(i => i.severity === 'low').length;
                    const totalThreats = inspectedIssues.length;

                    // Compute Safety rating index (starts at 100)
                    let safetyRating = 100 - (critCount * 35 + hgCount * 18 + medCount * 10 + lwCount * 4);
                    safetyRating = Math.max(0, Math.min(100, safetyRating));

                    // Category counts
                    const secCat = inspectedIssues.filter(i => i.category === 'security' || i.category === 'vulnerability').length;
                    const bugCat = inspectedIssues.filter(i => i.category === 'bug').length;
                    const perfCat = inspectedIssues.filter(i => i.category === 'performance').length;
                    const smellCat = inspectedIssues.filter(i => i.category === 'smell').length;

                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#090b0e] border border-white/5 rounded-2xl p-5 select-none font-mono">
                        
                        {/* Circular Compliance Ring */}
                        <div className="lg:col-span-4 bg-white/[0.01] border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
                          <div className="absolute w-32 h-32 rounded-full bg-[#adf500]/5 blur-xl pointer-events-none" />
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-3">Compliance Meter</span>
                          
                          <div className="relative w-28 h-28 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                              <path
                                className="text-white/5"
                                strokeWidth="2.8"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className="transition-all duration-1000 ease-out"
                                strokeDasharray={`${safetyRating}, 100`}
                                strokeWidth="2.8"
                                strokeLinecap="round"
                                stroke={safetyRating >= 85 ? "#adf500" : safetyRating >= 60 ? "#ffaa00" : "#ff3333"}
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <div className="absolute flex flex-col items-center justify-center">
                              <span className="text-xl font-bold font-sans text-white leading-none">{safetyRating}%</span>
                              <span className="text-[8px] text-slate-500 uppercase mt-0.5 tracking-wider">SECURE</span>
                            </div>
                          </div>
                          
                          <span className="text-[10px] mt-4 font-bold text-slate-300 bg-white/5 px-2.5 py-1 rounded-full uppercase tracking-wider">
                            {safetyRating >= 85 ? 'Grade A - Secure' : safetyRating >= 65 ? 'Grade B - Warning' : 'Grade C - Deficient'}
                          </span>
                        </div>

                        {/* Horizontal Severity Distribution Bars */}
                        <div className="lg:col-span-4 bg-white/[0.01] border border-white/5 rounded-xl p-4 flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-4">Vulnerability Distribution</span>
                            <div className="space-y-3 font-mono text-[9.5px]">
                              
                              <div>
                                <div className="flex justify-between text-slate-300 mb-1">
                                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />CRITICAL</span>
                                  <span className="font-bold text-red-400">{critCount}</span>
                                </div>
                                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-red-500 rounded-full transition-all duration-500" style={{ width: `${totalThreats ? (critCount / totalThreats) * 100 : 0}%` }} />
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between text-slate-300 mb-1">
                                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-orange-400" />HIGH RISK</span>
                                  <span className="font-bold text-orange-400">{hgCount}</span>
                                </div>
                                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-orange-400 rounded-full transition-all duration-500" style={{ width: `${totalThreats ? (hgCount / totalThreats) * 100 : 0}%` }} />
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between text-slate-300 mb-1">
                                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-300" />MEDIUM RISK</span>
                                  <span className="font-bold text-amber-300">{medCount}</span>
                                </div>
                                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-300 rounded-full transition-all duration-500" style={{ width: `${totalThreats ? (medCount / totalThreats) * 100 : 0}%` }} />
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between text-slate-300 mb-1">
                                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-sky-400" />LOW / SMELL</span>
                                  <span className="font-bold text-sky-400">{lwCount}</span>
                                </div>
                                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-sky-400 rounded-full transition-all duration-500" style={{ width: `${totalThreats ? (lwCount / totalThreats) * 100 : 0}%` }} />
                                </div>
                              </div>

                            </div>
                          </div>
                        </div>

                        {/* Category Counter / PDF Report Downloader */}
                        <div className="lg:col-span-4 bg-white/[0.01] border border-white/5 rounded-xl p-4 flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-3">Category Audits</span>
                            <div className="grid grid-cols-2 gap-2 text-[9.5px]">
                              <div className="bg-white/[0.02] border border-white/5 p-2 rounded-lg flex flex-col">
                                <span className="text-slate-500 uppercase tracking-widest text-[8px] font-bold">🛡️ SECURITY</span>
                                <span className="text-slate-200 mt-1 font-bold font-sans text-xs">{secCat}</span>
                              </div>
                              <div className="bg-white/[0.02] border border-white/5 p-2 rounded-lg flex flex-col">
                                <span className="text-slate-500 uppercase tracking-widest text-[8px] font-bold">🔧 LOGIC BUGS</span>
                                <span className="text-slate-200 mt-1 font-bold font-sans text-xs">{bugCat}</span>
                              </div>
                              <div className="bg-white/[0.02] border border-white/5 p-2 rounded-lg flex flex-col">
                                <span className="text-slate-500 uppercase tracking-widest text-[8px] font-bold">⚡ PERFORMANCE</span>
                                <span className="text-slate-200 mt-1 font-bold font-sans text-xs">{perfCat}</span>
                              </div>
                              <div className="bg-white/[0.02] border border-white/5 p-2 rounded-lg flex flex-col">
                                <span className="text-slate-500 uppercase tracking-widest text-[8px] font-bold">🧹 CODE SMELL</span>
                                <span className="text-slate-200 mt-1 font-bold font-sans text-xs">{smellCat}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={handleDownloadPDFReport}
                            className="mt-3.5 w-full p-2.5 bg-cyber-lime hover:bg-[#c3fc05] text-black font-mono font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyber-lime/10"
                          >
                            <Download className="w-4 h-4 text-black" />
                            Download PDF Report
                          </button>

                          <button
                            onClick={handleGenerateAISummary}
                            disabled={isLoadingSummary}
                            className="mt-2 w-full p-2.5 bg-[#050608] hover:bg-white/[0.04] text-[#adf500] border border-cyber-lime/35 hover:border-cyber-lime font-mono font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                          >
                            <Sparkles className={`w-4 h-4 text-cyber-lime ${isLoadingSummary ? 'animate-spin' : 'animate-pulse'}`} />
                            {isLoadingSummary ? 'Generating Summary...' : '✨ Generate AI Summary'}
                          </button>
                        </div>

                      </div>
                    );
                  })()}

                  {/* AI EXECUTIVE SUMMARY REPORT CONTAINER */}
                  {(isLoadingSummary || summaryReport || summaryError) && (
                    <div className="bg-[#0b0e12] border border-cyber-lime/25 rounded-2xl p-5 relative overflow-hidden font-mono shadow-md shadow-cyber-lime/5 animate-fadeIn">
                      {/* Ambient Glow effect */}
                      <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-[#adf500]/5 blur-2xl pointer-events-none" />
                      
                      <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-4">
                        <div className="flex items-center gap-2">
                          <Bot className="w-4 h-4 text-cyber-lime" />
                          <span className="text-[11px] font-mono font-extrabold text-white uppercase tracking-wider">
                            AI-Powered Scan Summary Report
                          </span>
                        </div>
                        {summaryReport && !isLoadingSummary && (
                          <button
                            onClick={() => {
                              setSummaryReport(null);
                            }}
                            className="text-slate-500 hover:text-white text-[9px] uppercase font-mono tracking-wider cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/5 border border-white/5 transition"
                          >
                            Clear View
                          </button>
                        )}
                      </div>

                      {isLoadingSummary && (
                        <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
                          <RefreshCw className="w-6 h-6 text-cyber-lime animate-spin" />
                          <p className="text-[10px] font-mono text-cyber-lime font-bold uppercase tracking-widest animate-pulse">
                            Synthesizing audit vectors and structural reports...
                          </p>
                        </div>
                      )}

                      {summaryError && !isLoadingSummary && (
                        <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-xl text-red-400 text-[10.5px]">
                          ❌ {summaryError}
                        </div>
                      )}

                      {summaryReport && !isLoadingSummary && (
                        <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                          {renderSummaryMarkdown(summaryReport)}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4">
                    {inspectedIssues.map((issue) => (
                    <div 
                      key={issue.id} 
                      className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-start justify-between gap-4 bg-white/[0.01]
                        ${issue.severity === 'critical' || issue.severity === 'high' ? 'border-amber-500/30 bg-amber-500/[0.02]' : 'border-cyber-lime/20 bg-cyber-lime/[0.01]'}
                      `}
                    >
                      <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-2.5">
                          <span className={`text-[9px] uppercase tracking-widest font-mono font-bold px-2 py-0.5 rounded border
                            ${issue.severity === 'critical' || issue.severity === 'high' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-cyber-lime/10 text-cyber-lime border-cyber-lime/20'}
                          `}>
                            {issue.severity}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Detected at Line {issue.line} | Confidence factor: {issue.confidence}%
                          </span>
                        </div>
                        <p className="text-slate-200 text-xs font-sans font-medium leading-relaxed">{issue.explanation}</p>
                        {issue.suggestedFix && (
                          <div className="bg-black/40 rounded-xl p-3 border border-white/5 space-y-1 mt-1 font-mono text-[10px]">
                            <p className="text-[9px] text-cyber-lime font-bold uppercase tracking-wider">Suggested Correction Block:</p>
                            <pre className="text-[#a4e600] text-[11px] leading-relaxed font-mono overflow-x-auto select-all p-1.5">{issue.suggestedFix}</pre>
                          </div>
                        )}
                      </div>
                      <div className="shrink-0 text-2xl filter saturate-50 select-none">
                        {issue.category === 'security' || issue.category === 'vulnerability' ? '🛡️' : '🔧'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              ) : (
                <div className="py-20 text-center text-slate-400 space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-cyber-lime mx-auto" />
                  <p className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">No active analysis reports found</p>
                  <p className="text-[10px] font-mono text-slate-500 max-w-md mx-auto">
                    {scanMessage || 'Click "AI Audit Scan" in the bottom-right. The Autonomous Code Review Agent will query model vectors to parse code vulnerabilities.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'rectify' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <h5 className="text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyber-lime animate-pulse" />
                  Gemini Code Auto-Rectification & Patch Workspace
                </h5>
                <span className="text-[9px] font-mono bg-cyber-lime/10 text-cyber-lime border border-cyber-lime/20 px-2 rounded-full font-bold">
                  AUTONOMIC FIX ENGINE v1
                </span>
              </div>

              {isRectifying ? (
                <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-4">
                  <RefreshCw className="w-9 h-9 text-cyber-lime animate-spin" />
                  <div className="text-center space-y-1.5">
                    <p className="text-xs font-mono text-cyber-lime font-bold uppercase tracking-wider animate-pulse">Rectifying programming code structure...</p>
                    <p className="text-[10px] text-slate-500 font-mono max-w-xs mx-auto">Resolving pointers, memory allocations, safety standards, and syntax bounds via server Gemini APIs.</p>
                  </div>
                </div>
              ) : rectifiedSource ? (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  {/* Left Explanation Column */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-cyber-lime/[0.02] border border-cyber-lime/15 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-cyber-lime uppercase tracking-wider">
                        <Check className="w-4 h-4 text-cyber-lime" />
                        Rectified Enhancements:
                      </div>
                      <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
                        {rectifyExplanation.split('\n').map((line, idx) => (
                          <div key={idx} className="flex gap-2 font-sans">
                            <span className="text-cyber-lime/70 select-none">•</span>
                            <span className="flex-1">{line.replace(/^- /, "")}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleApplyRectifiedPatch}
                      disabled={rectifiedSuccessfully}
                      className={`w-full py-3.5 rounded-xl text-black font-mono font-extrabold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer shadow-lg shadow-cyber-lime/10
                        ${rectifiedSuccessfully ? 'bg-[#adf500] text-black border-cyber-lime' : 'bg-cyber-lime hover:bg-[#b0f300]'}
                      `}
                    >
                      {rectifiedSuccessfully ? (
                        <>
                          <Check className="w-4 h-4 text-black font-extrabold" />
                          <span>Patch Applied Successfully!</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4 text-black" />
                          <span>Apply Rectified Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Right Rectified Code Screen Column */}
                  <div 
                    style={getThemeCssVariables()}
                    className={`lg:col-span-3 border border-white/10 ${SYNTAX_THEMES[syntaxTheme].bg} rounded-xl p-4 overflow-auto max-h-[360px] font-mono leading-relaxed text-[11px] transition-all duration-250`}
                  >
                    <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3">
                      <span className="text-[10px] text-cyber-lime font-mono font-extrabold uppercase tracking-widest">AI Clean Refactored Output</span>
                      <span className="text-[9px] text-slate-500 font-mono">STABLE & SECURED</span>
                    </div>
                    {renderFormattedLines(rectifiedSource)}
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center text-slate-400 space-y-3">
                  <Sparkles className="w-10 h-10 text-cyber-lime mx-auto" />
                  <p className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider text-center">Trigger AI Code Rectifier</p>
                  <p className="text-[10px] font-mono text-slate-500 max-w-md mx-auto">
                    Let Gemini analyze your code block, automatically draft a corrected, safe program structure, resolve memory leaks or security vulnerabilities, and click "Apply" to replace your code instantly.
                  </p>
                  <button
                    onClick={handleTriggerRectify}
                    className="p-2 py-1.5 bg-cyber-lime hover:bg-[#b0f300] text-black font-mono font-bold text-[10px] uppercase rounded-lg tracking-wider transition cursor-pointer"
                  >
                    Rectify Now
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Workspace Action bar */}
        <div className="bg-[#0b0e12] py-3.5 px-5 border-t border-white/10 flex items-center justify-end gap-4 shrink-0">

          <div className="flex items-center gap-2">
            {activeTab === 'editor' && (
              isEditing ? (
                <>
                  <button
                    onClick={() => {
                      setEditedCode(activeFile.content);
                      setIsEditing(false);
                    }}
                    className="px-3.5 py-1.5 rounded-lg border border-white/15 text-slate-400 hover:text-slate-200 cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider"
                  >
                    Revert
                  </button>
                  <button
                    onClick={handleSaveManual}
                    className="px-4 py-1.5 rounded-lg bg-cyber-lime hover:bg-[#b0f300] text-black cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider shadow-md shadow-cyber-lime/10"
                  >
                    Save Changes
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-3.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/[0.03] text-slate-300 cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider"
                  >
                    Edit Code
                  </button>
                  <button
                    onClick={handleTriggerScan}
                    disabled={isLoadingReview}
                    className="px-4 py-1.5 rounded-lg bg-cyber-lime hover:bg-[#b0f300] text-black cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider shadow-md shadow-cyber-lime/10 transition-transform active:scale-95"
                  >
                    AI Audit Scan
                  </button>
                </>
              )
            )}

            {activeTab === 'scan' && (
              <button
                onClick={handleTriggerScan}
                disabled={isLoadingReview}
                className="px-4 py-1.5 rounded-lg bg-cyber-lime hover:bg-[#b0f300] text-black cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider shadow-md shadow-cyber-lime/10 transition flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingReview ? 'animate-spin' : ''}`} />
                Rescan Code
              </button>
            )}

            {activeTab === 'rectify' && rectifiedSource && (
              <button
                onClick={handleTriggerRectify}
                disabled={isRectifying}
                className="px-4 py-1.5 rounded-lg border border-cyber-lime/30 text-cyber-lime hover:bg-cyber-lime/10 cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3 h-3 ${isRectifying ? 'animate-spin' : ''}`} />
                Re-rectify
              </button>
            )}
          </div>
        </div>

      </div>

      {/* File-Specific Notes Panel - Mobile & Laptop Adaptive Heights */}
      <div className="xl:col-span-1 border border-white/10 rounded-2xl bg-[#090b0e] p-4 flex flex-col gap-3 h-[390px] sm:h-[440px] xl:h-[540px] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        {/* Right Panel Tab Switcher */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2 shrink-0 select-none">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setRightPanelTab('notes')}
              className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg transition-all duration-150 border ${
                rightPanelTab === 'notes'
                  ? 'bg-cyber-lime/10 text-cyber-lime border-cyber-lime/20'
                  : 'text-slate-400 hover:text-white border-transparent hover:bg-white/5'
              }`}
            >
              📝 Notes
            </button>
            <button
              type="button"
              onClick={() => setRightPanelTab('history')}
              className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg transition-all duration-150 flex items-center gap-1 border ${
                rightPanelTab === 'history'
                  ? 'bg-cyber-lime/15 text-cyber-lime border-cyber-lime/25'
                  : 'text-slate-400 hover:text-white border-transparent hover:bg-white/5'
              }`}
            >
              <Database className="w-2.5 h-2.5" />
              Revisions
            </button>
          </div>
          <p className="text-[9px] text-slate-500 font-mono truncate max-w-[80px]">
            {activeFile ? activeFile.path : "sandbox_script"}
          </p>
        </div>

        {rightPanelTab === 'notes' ? (
          <div className="flex-1 flex flex-col gap-2.5 min-h-0">
            <div className="border-b border-white/5 pb-1">
              <h4 className="text-white font-mono font-bold text-[10px] tracking-wider uppercase flex items-center gap-2">
                Workspace Notes
              </h4>
              <p className="text-[8px] text-slate-500 mt-0.5 font-mono">
                Active: <span className="text-cyber-lime font-bold">{activeFile ? activeFile.path : "No active file"}</span>
              </p>
            </div>

            <textarea
              disabled={!activeFile}
              value={activeFile ? (notes[activeFile.path] || '') : ''}
              onChange={(e) => {
                if (activeFile) {
                  const text = e.target.value;
                  setNotes(prev => {
                    const updated = { ...prev, [activeFile.path]: text };
                    try {
                      const storageKey = getLocalNotesKey(userEmail);
                      localStorage.setItem(storageKey, JSON.stringify(updated));
                    } catch (err) {}
                    return updated;
                  });
                  setSyncStatus('local');
                }
              }}
              placeholder={
                activeFile 
                  ? `Jot down code adjustments, snippets, API schemas, or reminder logs specific to "${activeFile.path}" here...`
                  : "No active file selected. Click any file from the Source Sandbox sidebar to start taking notes."
              }
              className="w-full flex-1 bg-black/40 border border-white/5 hover:border-white/10 focus:border-cyber-lime/30 p-3 rounded-xl font-mono text-[11.5px] leading-relaxed text-slate-300 placeholder-slate-600 focus:outline-none focus:ring-0 resize-none transition-all duration-150"
            />

            {activeFile && (
              <button
                type="button"
                disabled={syncStatus === 'syncing'}
                onClick={() => handleSaveNote(activeFile.path, notes[activeFile.path] || '')}
                className="w-full py-2.5 bg-cyber-lime hover:bg-[#b0f300] disabled:bg-cyber-lime/50 text-black font-mono font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-cyber-lime/10 active:scale-[0.98] select-none shrink-0"
              >
                {syncStatus === 'syncing' ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-black" />
                    <span>Syncing with Cloud...</span>
                  </>
                ) : saveSuccessTimer ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-black animate-bounce" />
                    <span>Successfully Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 text-black" />
                    <span>Save Note</span>
                  </>
                )}
              </button>
            )}
            
            {activeFile && (
              <div className="space-y-2 mt-1 shrink-0 select-none">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  {syncStatus === 'synced' ? (
                    <span className="text-cyber-lime flex items-center gap-1" title="Stored safely in your Supabase DB rules">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyber-lime animate-pulse"></span>
                      Synced to Supabase Cloud
                    </span>
                  ) : syncStatus === 'syncing' ? (
                    <span className="text-yellow-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-ping"></span>
                      Syncing with Cloud DB...
                    </span>
                  ) : (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-slate-400 flex items-center gap-1 font-mono uppercase tracking-wider text-[9px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyber-lime animate-pulse"></span>
                        Cloud Synced Storage
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSaveNote(activeFile.path, '')}
                    className="text-slate-500 hover:text-rose-450 transition-colors uppercase font-bold text-[9px] tracking-wider cursor-pointer font-mono"
                  >
                    Clear Notes
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-2.5 min-h-0">
            {/* Historical Backups / Revisions History Panel */}
            <div className="flex items-center justify-between shrink-0 mb-1 select-none">
              <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider font-bold">
                Cloud Backups ({historyList.filter(item => !activeFile || item.path === activeFile.path).length})
              </span>
              <button
                type="button"
                onClick={fetchHistory}
                disabled={isLoadingHistory}
                className="text-[9px] text-cyber-lime hover:opacity-80 font-mono font-bold uppercase flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-2.5 h-2.5 ${isLoadingHistory ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {isLoadingHistory ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-5">
                <RefreshCw className="w-5 h-5 animate-spin text-cyber-lime/70 mb-2" />
                <p className="text-[10px] font-mono text-slate-400">Loading historical revisions...</p>
              </div>
            ) : historyList.filter(item => !activeFile || item.path === activeFile.path).length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-5 border border-dashed border-white/5 rounded-xl bg-white/[0.01]">
                <Database className="w-6 h-6 text-slate-500 mb-2" />
                <p className="text-[10px] font-mono text-slate-400 leading-relaxed">
                  No cloud revisions recorded yet for this file.
                </p>
                <p className="text-[9px] font-mono text-slate-500 mt-1">
                  Revisions are securely auto-saved each time you save code updates!
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-none">
                {restoreSuccessPath && (
                  <div className="p-2 bg-cyber-lime/10 border border-cyber-lime/25 rounded-xl text-center text-[9px] font-mono text-cyber-lime animate-pulse uppercase tracking-wider font-bold shrink-0">
                    🎉 Restored backup successfully!
                  </div>
                )}
                {historyList
                  .filter(item => !activeFile || item.path === activeFile.path)
                  .map((item) => {
                    const date = new Date(item.timestamp);
                    const isCurrentActive = activeFile && item.content === activeFile.content;
                    return (
                      <div 
                        key={item.id} 
                        className={`p-2 rounded-xl border flex flex-col gap-1.5 transition-all duration-150 ${
                          isCurrentActive 
                            ? 'bg-cyber-lime/5 border-cyber-lime/20' 
                            : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex flex-col">
                            <span className="text-[9px] font-mono text-slate-300 font-bold truncate max-w-[130px]" title={item.path}>
                              {item.path}
                            </span>
                            <span className="text-[8px] font-mono text-slate-500 mt-0.5">
                              {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                          {isCurrentActive && (
                            <span className="text-[8px] font-mono bg-cyber-lime/10 text-cyber-lime px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold border border-cyber-lime/20 whitespace-nowrap">
                              Active
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewHistoryItem(item)}
                            className="flex-1 py-1 bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-[9px] uppercase tracking-wider rounded font-bold cursor-pointer transition border border-white/5 text-center"
                          >
                            👁️ View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRestoreHistory(item)}
                            className="flex-1 py-1 bg-cyber-lime hover:opacity-90 text-black font-mono text-[9px] uppercase tracking-wider rounded font-extrabold cursor-pointer transition text-center"
                          >
                            🔄 Restore
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}


      </div>

      {/* Historical File Backup Viewer Overlay */}
      {previewHistoryItem && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl border border-white/10 rounded-2xl bg-[#090b0e] flex flex-col h-[70vh] shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden">
            <div className="bg-[#0b0e12] px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex flex-col">
                <span className="text-[10px] text-cyber-lime font-mono font-extrabold uppercase tracking-widest">Historical Cloud Snapshot Preview</span>
                <span className="text-white text-xs font-mono font-bold mt-0.5">{previewHistoryItem.path}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-slate-500 font-mono">
                  Saved at: {new Date(previewHistoryItem.timestamp).toLocaleString()}
                </span>
                <button
                  onClick={() => setPreviewHistoryItem(null)}
                  className="p-1 text-slate-400 hover:text-white hover:bg-white/5 rounded cursor-pointer transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 font-mono text-[11px] leading-relaxed bg-[#040507] scrollbar-none">
              <pre className="text-slate-300 whitespace-pre-wrap font-mono text-xs select-text">
                <code>{previewHistoryItem.content}</code>
              </pre>
            </div>

            <div className="bg-[#0b0e12] p-4 border-t border-white/10 flex items-center justify-end gap-2.5 shrink-0">
              <button
                onClick={() => setPreviewHistoryItem(null)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-[10px] uppercase tracking-wider rounded-xl font-bold cursor-pointer transition border border-white/5"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  handleRestoreHistory(previewHistoryItem);
                  setPreviewHistoryItem(null);
                }}
                className="px-4 py-2 bg-cyber-lime hover:opacity-90 text-black font-mono text-[10px] uppercase tracking-wider rounded-xl font-extrabold cursor-pointer transition"
              >
                Restore This Backup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
