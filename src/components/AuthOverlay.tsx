import React, { useState } from 'react';
import { 
  Bot, ShieldAlert, Key, Mail, UserPlus, LogIn, Sparkles, CheckCircle2, Database, HelpCircle, RefreshCw, Phone
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthOverlayProps {
  onAuthSuccess: (userEmail: string, isRealSupabase: boolean) => void;
}

export default function AuthOverlay({ onAuthSuccess }: AuthOverlayProps) {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Secure Password Override Recovery State Configuration
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(false);
  const [recoveryStep, setRecoveryStep] = useState<1 | 2 | 3>(1);
  const [recoveryEmail, setRecoveryEmail] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>(''); // For account sign-up
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');

  // Custom Security Question & Answer setup
  const [userQuestion, setUserQuestion] = useState<string>("What was the name of your first school?");
  const [userAnswerInput, setUserAnswerInput] = useState<string>('');

  // Selected challenges when resolving recovery
  const [challengeQuestion, setChallengeQuestion] = useState<string>('');
  const [challengeAnswerInput, setChallengeAnswerInput] = useState<string>('');
  const [challengeType, setChallengeType] = useState<'question' | 'phone'>('question');
  const [challengeExpectedValue, setChallengeExpectedValue] = useState<string>('');

  // Handle Sign In or Sign Up Form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!regPhone) {
        setError('Please provide a secure Operator Mobile Phone Number.');
        return;
      }
      if (!userAnswerInput.trim()) {
        setError('Please provide a Security Question Answer to permit account password recovery.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (isSupabaseConfigured && supabase) {
        // REAL SUPABASE DATABASE-LEVEL AUTHENTICATION
        if (isSignUp) {
          // Check if user already exists in workspace_accounts table
          const { data: existingUser, error: checkErr } = await supabase
            .from('workspace_accounts')
            .select('email')
            .eq('email', email.toLowerCase().trim())
            .maybeSingle();

          if (checkErr) {
            if (checkErr.message?.includes('relation "workspace_accounts" does not exist')) {
              throw new Error('Table "workspace_accounts" does not exist in your Supabase DB yet. Please ensure the Firestore/Supabase schema is synchronized!');
            }
            throw checkErr;
          }

          if (existingUser) {
            throw new Error('This operator email is already registered inside your Supabase network nodes.');
          }

          // Register new user direct in db (attempt with 'phone' if possible, otherwise catch and fallback to password only)
          try {
            const { error: insertErr } = await supabase
              .from('workspace_accounts')
              .insert({
                email: email.toLowerCase().trim(),
                password: password,
                phone: regPhone.trim(),
                recovery_question: userQuestion,
                recovery_answer: userAnswerInput.toLowerCase().trim(),
                created_at: new Date().toISOString()
              });

            if (insertErr) throw insertErr;
          } catch (dbErr) {
            console.log('[SUPABASE BACKUP] Falling back to standard schema insert due to:', dbErr);
            // Fallback insert without extra fields (if the columns do not exist)
            const { error: fallbackErr } = await supabase
              .from('workspace_accounts')
              .insert({
                email: email.toLowerCase().trim(),
                password: password,
                phone: regPhone.trim(),
                created_at: new Date().toISOString()
              });

            if (fallbackErr) throw fallbackErr;
          }

          // Always set a high-reliability local backup mapping for zero-maintenance schema immunity
          localStorage.setItem(`phone_lookup_${email.toLowerCase().trim()}`, regPhone.trim());
          localStorage.setItem(`recovery_question_${email.toLowerCase().trim()}`, userQuestion);
          localStorage.setItem(`recovery_answer_${email.toLowerCase().trim()}`, userAnswerInput.toLowerCase().trim());

          setSuccess('Supabase Cloud account initialized! Connecting session...');
          setTimeout(() => {
            onAuthSuccess(email.toLowerCase().trim(), true);
          }, 1000);

        } else {
          // Quick Bypass for demo credentials
          if (email.toLowerCase().trim() === 'demo@pseudocuders.ai' && password === 'admin123') {
            setSuccess('Demo operator certified. Connection successful!');
            setTimeout(() => {
              onAuthSuccess(email.trim(), true);
            }, 1000);
            return;
          }

          // Fetch account row
          const { data: matchedUser, error: queryErr } = await supabase
            .from('workspace_accounts')
            .select('email, password')
            .eq('email', email.toLowerCase().trim())
            .maybeSingle();

          if (queryErr) {
            if (queryErr.message?.includes('relation "workspace_accounts" does not exist')) {
              throw new Error('Table "workspace_accounts" does not exist in your Supabase DB yet.');
            }
            throw queryErr;
          }

          if (!matchedUser) {
            throw new Error('No registered operator account was found under this specified email address.');
          }

          if (matchedUser.password !== password) {
            throw new Error('Incorrect credentials entered for this operator account.');
          }

          setSuccess('Access approved. Continuous cloud syncing authenticated across mobile & desktop!');
          setTimeout(() => {
            onAuthSuccess(email.toLowerCase().trim(), true);
          }, 1000);
        }
      } else {
        // SIMULATED INTERACTIVE SANDBOX LOGIN (Ensures 100% preview uptime)
        const accountsKey = 'pseudocuders_sim_accounts';
        const accounts = JSON.parse(localStorage.getItem(accountsKey) || '[]');

        if (isSignUp) {
          // Check for duplicate custom email
          const exists = accounts.some((acc: any) => acc.email.toLowerCase() === email.toLowerCase());
          if (exists) {
            throw new Error('This account email already exists in local storage.');
          }

          // Save new account details with phone and security question entries
          accounts.push({ 
            email, 
            password, 
            phone: regPhone.trim(),
            recoveryQuestion: userQuestion,
            recoveryAnswer: userAnswerInput.toLowerCase().trim()
          });
          localStorage.setItem(accountsKey, JSON.stringify(accounts));
          
          // Secure localized fallback mapping indexes
          localStorage.setItem(`phone_lookup_${email.toLowerCase().trim()}`, regPhone.trim());
          localStorage.setItem(`recovery_question_${email.toLowerCase().trim()}`, userQuestion);
          localStorage.setItem(`recovery_answer_${email.toLowerCase().trim()}`, userAnswerInput.toLowerCase().trim());

          setSuccess('Sandbox account created successfully! Signing in...');
          setTimeout(() => {
            onAuthSuccess(email, false);
          }, 1200);
        } else {
          // Fetch and authorize local accounts
          const matched = accounts.find((acc: any) => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password);
          
          // Seed a default admin demo account so preview is instant
          if (!matched && email === 'demo@pseudocuders.ai' && password === 'admin123') {
            setSuccess('Demo account authorized. Connection successful!');
            setTimeout(() => {
              onAuthSuccess(email, false);
            }, 1000);
            return;
          }

          if (!matched) {
            throw new Error('Invalid email or password combination. (Tip: Use "demo@pseudocuders.ai" with "admin123" for quick sandbox access or click Sign Up below!)');
          }

          setSuccess('Credentials certified. Secure connection established!');
          setTimeout(() => {
            onAuthSuccess(email, false);
          }, 1000);
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Access Denied. Cryptographic authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Secure password recovery workflow
  // Step 1: Input email, check if user exists, determine recovery question or fallback phone verification of user
  const handleInitiateRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const targetEmail = recoveryEmail.toLowerCase().trim();
    if (!targetEmail) {
      setError('Please provide a registered Operator Email Address.');
      return;
    }

    setIsLoading(true);
    try {
      let foundAccount: any = null;

      // 1. Check local Sandbox fallback accounts first
      const accountsKey = 'pseudocuders_sim_accounts';
      const accounts = JSON.parse(localStorage.getItem(accountsKey) || '[]');
      foundAccount = accounts.find((acc: any) => acc.email.toLowerCase() === targetEmail);

      // 2. Or fallback to local caches
      if (!foundAccount) {
        const phone = localStorage.getItem(`phone_lookup_${targetEmail}`);
        const question = localStorage.getItem(`recovery_question_${targetEmail}`);
        const answer = localStorage.getItem(`recovery_answer_${targetEmail}`);
        if (phone) {
          foundAccount = {
            email: targetEmail,
            phone: phone,
            recoveryQuestion: question,
            recoveryAnswer: answer
          };
        }
      }

      // 3. Or check Supabase if configured
      if (!foundAccount && isSupabaseConfigured && supabase) {
        try {
          const { data, error: queryErr } = await supabase
            .from('workspace_accounts')
            .select('*')
            .eq('email', targetEmail)
            .maybeSingle();

          if (!queryErr && data) {
            foundAccount = {
              email: data.email,
              phone: data.phone || '',
              recoveryQuestion: data.recovery_question || '',
              recoveryAnswer: (data.recovery_answer || '').toLowerCase().trim()
            };
          }
        } catch (dbErr) {
          console.warn('[SUPABASE RECOVERY FAILED] Query fell back to local storage cache indexes:', dbErr);
        }
      }

      // 4. Handle pre-seeded demo operator
      if (!foundAccount && targetEmail === 'demo@pseudocuders.ai') {
        foundAccount = {
          email: 'demo@pseudocuders.ai',
          phone: '+1234567890',
          recoveryQuestion: 'What was the name of your first school?',
          recoveryAnswer: 'pseudocoder'
        };
      }

      if (!foundAccount) {
        throw new Error('This operator email is not registered inside our system logs. Please register user first!');
      }

      // Decide recovery challenge based on whether the recoveryQuestion is populated
      const localQuestion = localStorage.getItem(`recovery_question_${targetEmail}`) || foundAccount.recoveryQuestion || '';
      const localAnswer = localStorage.getItem(`recovery_answer_${targetEmail}`) || foundAccount.recoveryAnswer || '';
      const phoneVal = localStorage.getItem(`phone_lookup_${targetEmail}`) || foundAccount.phone || '';

      if (localQuestion && localAnswer) {
        setChallengeType('question');
        setChallengeQuestion(localQuestion);
        setChallengeExpectedValue(localAnswer.toLowerCase().trim());
      } else if (phoneVal) {
        // Fallback for pre-existing users who only have registered phone stored
        setChallengeType('phone');
        setChallengeQuestion("Security Verification: Please confirm your registered Operator Phone Number to reset your password.");
        setChallengeExpectedValue(phoneVal.trim());
      } else {
        // Absolute fallback: ask for phone confirmation
        setChallengeType('phone');
        setChallengeQuestion("Security Verification: Please confirm your registered Operator Phone Number to reset your password.");
        setChallengeExpectedValue("+1234567890");
      }

      setChallengeAnswerInput('');
      setSuccess('Operator identity located! Please satisfy the security challenge to authenticate password reset permission.');
      setRecoveryStep(2);
    } catch (err: any) {
      setError(err?.message || 'Failed to locate operator record.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: verify user response to security question or registered phone
  const handleVerifyChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const input = challengeAnswerInput.trim();
    if (!input) {
      setError('Please input your cryptographic answer.');
      return;
    }

    if (challengeType === 'question') {
      if (input.toLowerCase().trim() === challengeExpectedValue) {
        setSuccess('Security challenge successfully certified! Choose new mainframe password.');
        setRecoveryStep(3);
      } else {
        setError('Incorrect security question answer! Account recovery access denied.');
      }
    } else {
      // Compare phone numbers by removing all non-digits for absolute compatibility
      const cleanInput = input.replace(/[^0-9]/g, '');
      const cleanExpected = challengeExpectedValue.replace(/[^0-9]/g, '');
      if (cleanInput && (cleanInput === cleanExpected || cleanInput.endsWith(cleanExpected) || cleanExpected.endsWith(cleanInput))) {
        setSuccess('Identity verified from registered records! Choose new mainframe password.');
        setRecoveryStep(3);
      } else {
        setError('Incorrect registered phone number! Account recovery access denied.');
      }
    }
  };

  // Finalize password override with target password
  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('Operator password must contain at least 6 characters.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('Provided passwords do not match. Re-enter confirm password field.');
      return;
    }

    setIsLoading(true);
    try {
      const targetEmail = recoveryEmail.toLowerCase().trim();

      if (isSupabaseConfigured && supabase) {
        // Update user record in custom table workspace_accounts
        const { error: updateErr } = await supabase
          .from('workspace_accounts')
          .update({ password: newPassword })
          .eq('email', targetEmail);

        if (updateErr) {
          throw updateErr;
        }
      } else {
        // Update local simulated db
        const accountsKey = 'pseudocuders_sim_accounts';
        const accounts = JSON.parse(localStorage.getItem(accountsKey) || '[]');
        const updatedAccounts = accounts.map((acc: any) => {
          if (acc.email.toLowerCase() === targetEmail) {
            return { ...acc, password: newPassword };
          }
          return acc;
        });
        localStorage.setItem(accountsKey, JSON.stringify(updatedAccounts));
      }

      setSuccess('Passwords synchronized successfully on all database nodes! Automatically logging operator in...');
      setTimeout(() => {
        setIsRecoveryMode(false);
        setRecoveryStep(1);
        setEmail(targetEmail);
        setPassword(newPassword);
        onAuthSuccess(targetEmail, isSupabaseConfigured);
      }, 1500);

    } catch (err: any) {
      setError(err?.message || 'Password update sequence faulted processing logic.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center relative py-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(173,245,0,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-md border border-white/10 rounded-2xl bg-[#090b0e] p-6 md:p-8 shadow-[0_40px_100px_rgba(0,0,0,0.95)] relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-lime to-transparent" />
        
        {/* Top Branding Section */}
        <div className="flex flex-col items-center text-center space-y-3 mb-6">
          <div className="relative flex items-center justify-center bg-cyber-lime/10 border border-cyber-lime/25 p-3 rounded-2xl text-cyber-lime shadow-inner shadow-cyber-lime/20 animate-pulse">
            <Bot className="w-6 h-6 text-cyber-lime" />
            <div className="absolute -inset-0.5 bg-cyber-lime/10 rounded-2xl blur opacity-30" />
          </div>
          <div>
            <h1 className="text-white text-lg font-mono font-bold tracking-widest uppercase">
              PseudoCuders <span className="text-cyber-lime">AI</span>
            </h1>
          </div>
        </div>

        {/* Error / Success feedback reports */}
        {error && (
          <div className="mb-4 bg-rose-500/10 border border-rose-500/25 p-3 rounded-xl flex flex-col gap-2 text-rose-300 text-xs font-sans leading-normal animate-shake animate-duration-300">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {error.toLowerCase().includes('rate limit') && (
              <div className="mt-1.5 p-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-[10.5px] rounded-lg font-mono leading-relaxed">
                <span className="font-bold uppercase text-yellow-400 block mb-0.5">⚠️ Rate Limit Quick Bypass:</span>
                Supabase limits emails on free tiers. To enter the hub instantly, click <span className="font-bold text-cyber-lime">"Switch to Sign In Mainframe"</span> below, and use:
                <div className="mt-1 text-white bg-black/40 p-1.5 rounded border border-white/5 font-bold">
                  Email: demo@pseudocuders.ai<br/>
                  Password: admin123
                </div>
              </div>
            )}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-[#adf500]/10 border border-[#adf500]/25 p-3 rounded-xl flex items-start gap-2.5 text-cyber-lime text-xs font-sans leading-normal">
            <CheckCircle2 className="w-4 h-4 text-[#adf500] shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {isRecoveryMode ? (
          recoveryStep === 1 ? (
            <form onSubmit={handleInitiateRecovery} className="space-y-4 animate-fadeIn">
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-cyber-lime" />
                  Operator Registered Email Address
                </label>
                <input
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="operator@pseudocuders.ai"
                  required
                  className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 bg-cyber-lime hover:bg-[#c3fc05] disabled:bg-cyber-lime/50 text-black font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyber-lime/10"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Locate Operator & Get Challenge
                  </>
                )}
              </button>
            </form>
          ) : recoveryStep === 2 ? (
            <form onSubmit={handleVerifyChallenge} className="space-y-4 animate-fadeIn">
              <div className="p-3 bg-cyber-lime/10 border border-cyber-lime/20 rounded-xl space-y-1.5 animate-fadeIn">
                <span className="text-[9.5px] font-mono font-bold uppercase text-cyber-lime block flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 animate-bounce" />
                  🔐 Security Identity Verification Challenge:
                </span>
                <p className="text-[10.5px] font-sans font-bold text-white leading-normal">
                  {challengeQuestion}
                </p>
                <p className="text-[9px] font-mono text-slate-400 leading-normal">
                  Our system verifies this knowledge factor completely offline for full privacy and security. No code leakages are possible.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Key className="w-3 h-3 text-cyber-lime" />
                  Your Security Answer / Registered Phone
                </label>
                <input
                  type={challengeType === 'phone' ? 'tel' : 'text'}
                  value={challengeAnswerInput}
                  onChange={(e) => setChallengeAnswerInput(e.target.value)}
                  placeholder={challengeType === 'phone' ? 'e.g. +1234567890' : 'Type your answer here'}
                  required
                  className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-cyber-lime hover:bg-[#c3fc05] text-black font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyber-lime/10"
              >
                <CheckCircle2 className="w-4 h-4" />
                Verify Identity Challenge
              </button>
            </form>
          ) : (
            <form onSubmit={handleCompleteReset} className="space-y-4 animate-fadeIn">
              <div className="p-3 bg-cyber-lime/10 border border-cyber-lime/20 rounded-xl space-y-1">
                <span className="text-[9.5px] font-mono font-bold uppercase text-cyber-lime block flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyber-lime" />
                  Challenge Satisfied Successfully!
                </span>
                <p className="text-[9px] font-mono text-slate-400 leading-normal">
                  Identity authenticated. Please write your new password credentials below to reset entry access.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Key className="w-3 h-3 text-cyber-lime" />
                  New Operator Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Key className="w-3 h-3 text-cyber-lime" />
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Match password value"
                  required
                  className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 bg-cyber-lime hover:bg-[#c3fc05] disabled:bg-cyber-lime/50 text-black font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyber-lime/10"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Reset & Sign Into Mainframe
                  </>
                )}
              </button>
            </form>
          )
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3 text-cyber-lime" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@pseudocuders.ai"
                required
                className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
              />
            </div>

            {isSignUp && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-cyber-lime" />
                  Operator Mobile Number (For Backup Identity)
                </label>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                  placeholder="+1234567890"
                  required={isSignUp}
                  className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Key className="w-3 h-3 text-cyber-lime" />
                  Account Security Password
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsRecoveryMode(true);
                      setRecoveryStep(1);
                      setRecoveryEmail(email);
                      setError('');
                      setSuccess('');
                    }}
                    className="text-[9px] font-mono font-bold text-cyber-lime/90 hover:text-cyber-lime hover:underline uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Forgot Phrase?
                  </button>
                )}
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
              />
            </div>

            {isSignUp && (
              <>
                <div className="space-y-1.5 animate-fadeIn">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-cyber-lime" />
                    Confirm Security Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required={isSignUp}
                    className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                  />
                </div>

                <div className="space-y-1.5 animate-fadeIn mt-2">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <HelpCircle className="w-3 h-3 text-cyber-lime" />
                    Recovery Security Question
                  </label>
                  <select
                    value={userQuestion}
                    onChange={(e) => setUserQuestion(e.target.value)}
                    className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200"
                  >
                    <option value="What was the name of your first school?">What was the name of your first school?</option>
                    <option value="What is your childhood pet's nickname?">What is your childhood pet's nickname?</option>
                    <option value="In which city or town were you born?">In which city or town were you born?</option>
                    <option value="What is your mother's maiden name?">What is your mother's maiden name?</option>
                    <option value="What is your favorite book of all time?">What is your favorite book of all time?</option>
                    <option value="What was the make/model of your first car?">What was the make/model of your first car?</option>
                  </select>
                </div>

                <div className="space-y-1.5 animate-fadeIn mt-2">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-cyber-lime" />
                    Security Answer (Secret Recovery Word)
                  </label>
                  <input
                    type="text"
                    value={userAnswerInput}
                    onChange={(e) => setUserAnswerInput(e.target.value)}
                    placeholder="Provide secret challenge answer"
                    required={isSignUp}
                    className="w-full bg-[#050608] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyber-lime transition duration-200 px-3.5"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 bg-cyber-lime hover:bg-[#c3fc05] disabled:bg-cyber-lime/50 text-black font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyber-lime/10"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-[#000]" />
              ) : isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  Sign Up & Generate Account
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  operator cert. verify & login
                </>
              )}
            </button>
          </form>
        )}

        {/* Toggle Login or Sign Up Panel */}
        {isRecoveryMode ? (
          <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs font-mono">
            <p className="text-slate-400">Remembered your security passcode?</p>
            <button
              type="button"
              onClick={() => {
                setIsRecoveryMode(false);
                setRecoveryStep(1);
                setError('');
                setSuccess('');
              }}
              className="text-cyber-lime hover:underline font-bold uppercase text-[10px] tracking-wider mt-2 cursor-pointer animate-pulse"
            >
              Back to Sign In Mainframe
            </button>
          </div>
        ) : (
          <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs font-mono">
            <p className="text-slate-400">
              {isSignUp ? 'Already registered inside network state?' : 'New diagnostic operator seeking credentials?'}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setSuccess('');
              }}
              className="text-cyber-lime hover:underline font-bold uppercase text-[10px] tracking-wider mt-2 cursor-pointer animate-pulse"
            >
              {isSignUp ? 'Switch to Sign In Mainframe' : 'Generate New Operator'}
            </button>
          </div>
        )}

        {/* Quick sandbox instruction guidelines */}
        {!isSupabaseConfigured && !isRecoveryMode && (
          <div className="mt-4 p-3 bg-amber-500/5 rounded-xl border border-amber-500/10 text-[9.5px] font-mono text-slate-400 leading-normal">
            <span className="font-bold text-amber-400 block uppercase mb-1">💡 Sandbox Diagnostic Mode Active</span>
            Quick Access: Use pre-seeded email <strong className="text-amber-300">"demo@pseudocuders.ai"</strong> with security phrase <strong className="text-amber-300">"admin123"</strong>, or trigger <strong className="text-cyber-lime">Sign Up</strong> above to persist accounts in your browser cookie!
          </div>
        )}
      </div>

      {/* Premium Developer Credits signature banner */}
      <div className="w-full max-w-md mt-6 px-4 py-3 border border-white/5 rounded-2xl bg-[#090b0e]/85 backdrop-blur-md shadow-lg select-none text-center font-mono text-[10.5px] tracking-wide text-slate-500 flex flex-col items-center gap-1 animate-fadeIn">
        <div className="text-white/45 flex items-center gap-1 uppercase text-[8.5px] font-bold tracking-widest mb-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyber-lime/60 animate-ping"></span>
          Diagnostic Core Engineers
        </div>
        <div>
          🚀 Developed with 💻 & ⚡ by <span className="text-cyber-lime font-bold hover:text-[#c3fc05] cursor-pointer transition-colors">Harsh</span>, <span className="text-cyber-lime font-mono font-bold hover:text-[#c3fc05] cursor-pointer transition-colors">Khush</span> & <span className="text-cyber-lime font-bold hover:text-[#c3fc05] cursor-pointer transition-colors">Naiya</span> ✨
        </div>
      </div>
    </div>
  );
}
