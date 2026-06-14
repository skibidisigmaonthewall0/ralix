'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion as fm, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Plus, Trash2, CheckCircle, Circle, LogOut, ChevronDown, Award, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import RalixLogo from '@/components/ui/logo';
import Cookies from 'js-cookie';

// Interface for Tasks
interface Task {
  id: string;
  title: string;
  is_completed: boolean;
  email: string;
  created_at: string;
}

// Helper to mask the license key
const formatKey = (key: string, show: boolean) => {
  if (!key) return '';
  if (show) return key;
  const parts = key.split('-');
  if (parts.length === 4) {
    return `${parts[0]}-${parts[1]}-•••••-•••••`;
  }
  return key.slice(0, 11) + '••••••••••••';
};

export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);

  // Password Setup States
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [setupError, setSetupError] = useState('');
  const [setupLoading, setSetupLoading] = useState(false);
  const [showSetupPwd, setShowSetupPwd] = useState(false);
  const [showSetupConfirmPwd, setShowSetupConfirmPwd] = useState(false);
  
  // Timer States
  const [selectedDuration, setSelectedDuration] = useState(1800); // Default 30m (in seconds)
  const [timeLeft, setTimeLeft] = useState(1800);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerDropdownOpen, setTimerDropdownOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Tasks States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loadingTasks, setLoadingTasks] = useState(true);

  // Gamified Core Pulse Level
  const [pulseScale, setPulseScale] = useState(1);
  const [coreEnergy, setCoreEnergy] = useState(0); // 0 to 100 representing charge level

  // Verify Session Cookie via API
  useEffect(() => {
    const verifySession = async () => {
      try {
        const res = await fetch('/api/session');
        if (!res.ok) {
          router.push('/');
          return;
        }
        const data = await res.json();
        if (data.authorized && data.email) {
          setUserEmail(data.email);
          setHasPassword(data.hasPassword);
          
          // Fetch the active license key for this email
          const { data: keyData, error: keyError } = await supabase
            .from('license_keys')
            .select('key')
            .eq('activated_by', data.email)
            .eq('is_activated', true)
            .limit(1)
            .maybeSingle();

          if (!keyError && keyData) {
            setLicenseKey(keyData.key);
          }
        } else {
          router.push('/');
        }
      } catch (err) {
        console.error('Failed to verify session:', err);
        router.push('/');
      }
    };
    verifySession();
  }, [router]);

  // Fetch Tasks from Supabase once user email is resolved
  useEffect(() => {
    if (!userEmail) return;

    const fetchTasks = async () => {
      setLoadingTasks(true);
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('email', userEmail)
          .order('is_completed', { ascending: true })
          .order('created_at', { ascending: false });

        if (error) throw error;
        setTasks(data || []);
      } catch (err) {
        console.error('Error fetching tasks:', err);
      } finally {
        setLoadingTasks(false);
      }
    };

    fetchTasks();
  }, [userEmail]);

  // Timer Tick Logic
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            // Completed focus session! Level up energy
            setCoreEnergy((c) => Math.min(c + 25, 100));
            // Play a soft alert if audio is supported, or custom logic
            try {
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-120.wav');
              audio.volume = 0.3;
              audio.play();
            } catch {}
            return selectedDuration;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, selectedDuration]);

  // Charging up animation / Pulse logic
  useEffect(() => {
    let animationFrame: number;
    let tick = 0;

    const animateCore = () => {
      tick += isTimerRunning ? 0.08 : 0.02;
      const basePulse = Math.sin(tick) * 0.05 + 1;
      
      // Charge-up factor increases the pulse scale slightly when timer is running
      const runningBoost = isTimerRunning ? 0.04 : 0;
      setPulseScale(basePulse + runningBoost);

      animationFrame = requestAnimationFrame(animateCore);
    };

    animateCore();

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isTimerRunning]);

  // Helper to Format Time
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const formattedMins = mins.toString().padStart(2, '0');
    const formattedSecs = secs.toString().padStart(2, '0');

    if (hrs > 0) {
      return `${hrs}:${formattedMins}:${formattedSecs}`;
    }
    return `${formattedMins}:${formattedSecs}`;
  };

  // Add Task to Supabase
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !userEmail) return;

    const tempTitle = newTaskTitle.trim();
    setNewTaskTitle('');

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ email: userEmail, title: tempTitle, is_completed: false }])
        .select()
        .single();

      if (error) throw error;
      
      // Update state locally at the top of tasks list
      if (data) {
        setTasks((prev) => [data, ...prev]);
      }
    } catch (err) {
      console.error('Error adding task:', err);
    }
  };

  // Toggle Task Completion
  const handleToggleTask = async (task: Task) => {
    const updatedStatus = !task.is_completed;
    
    // Optimistic Update
    setTasks((prev) => {
      const updated = prev.map((t) => 
        t.id === task.id ? { ...t, is_completed: updatedStatus } : t
      );
      // Re-sort: uncompleted first, then completed. Preserve date order.
      return updated.sort((a, b) => {
        if (a.is_completed !== b.is_completed) {
          return a.is_completed ? 1 : -1;
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    });

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ is_completed: updatedStatus })
        .eq('id', task.id);

      if (error) throw error;

      // Charge up the core if completing a task!
      if (updatedStatus) {
        setCoreEnergy((c) => Math.min(c + 10, 100));
      } else {
        setCoreEnergy((c) => Math.max(c - 10, 0));
      }
    } catch (err) {
      console.error('Error toggling task:', err);
      // Revert if error
      // Reload from DB
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('email', userEmail)
        .order('is_completed', { ascending: true })
        .order('created_at', { ascending: false });
      if (data) setTasks(data);
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  // Select focus duration options
  const durationOptions = [
    { label: '15m Session', value: 900 },
    { label: '30m Session', value: 1800 },
    { label: '1h Session', value: 3600 },
    { label: '2h Session', value: 7200 },
  ];

  const handleSelectDuration = (val: number) => {
    setSelectedDuration(val);
    setTimeLeft(val);
    setIsTimerRunning(false);
    setTimerDropdownOpen(false);
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await fetch('/api/session', { method: 'DELETE' });
    } catch (err) {
      console.error('Logout API call failed:', err);
    }
    Cookies.remove('ralix_session_token');
    Cookies.remove('ralix_session');
    router.push('/');
  };

  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (setupPassword.length < 6) {
      setSetupError('Password must be at least 6 characters long.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setSetupError('Passwords do not match.');
      return;
    }

    setSetupLoading(true);
    setSetupError('');

    try {
      const res = await fetch('/api/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: setupPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        setHasPassword(true);
      } else {
        setSetupError(data.error || 'Failed to save password.');
      }
    } catch {
      setSetupError('Network error. Please try again.');
    } finally {
      setSetupLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-neutral-950 bg-cyber-grid text-white flex flex-col">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Nav Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/5">
        <RalixLogo size="md" />
        
        {/* User Session Info / Logout */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Locked In</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-300 font-mono select-none">
                {licenseKey ? formatKey(licenseKey, showKey) : userEmail}
              </span>
              {licenseKey && (
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="text-neutral-500 hover:text-cyan-400 transition-colors focus:outline-none p-1"
                  title={showKey ? "Hide License Key" : "Show License Key"}
                >
                  <fm.div
                    animate={{ y: [0, -2, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.5,
                      ease: "easeInOut"
                    }}
                  >
                    {showKey ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </fm.div>
                </button>
              )}
            </div>
          </div>

          {/* Level indicators */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-950/20 text-cyan-400 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span className="font-mono">{coreEnergy}% Core</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center p-2.5 rounded-xl border border-white/5 hover:border-red-500/30 hover:bg-red-950/20 hover:text-red-400 text-neutral-400 transition-all duration-300"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Dashboard Content Grid */}
      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Gamified Core & Focus Clock (7 Cols) */}
        <section className="lg:col-span-7 flex flex-col items-center justify-center gap-8 glass-panel rounded-2xl border border-white/10 p-8 shadow-glass min-h-[550px] relative overflow-hidden">
          
          {/* Aesthetic border neon highlight */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
          
          {/* The Gamified Core: pulses and charges */}
          <div className="relative flex items-center justify-center w-64 h-64">
            
            {/* Outer Circular Circuit Trace Ring - rotates slowly when idle, fast when running */}
            <div 
              className={`absolute inset-0 border-2 border-dashed border-cyan-500/10 rounded-full transition-transform ${isTimerRunning ? 'animate-spin-slow' : 'animate-spin-slow'}`}
              style={{ 
                animationDuration: isTimerRunning ? '8s' : '40s',
                transform: `scale(${pulseScale})`
              }} 
            />

            {/* Inner Rotating Tech Segment Ring */}
            <div 
              className={`absolute w-[80%] h-[80%] border-4 border-double border-blue-500/15 rounded-full transition-transform ${isTimerRunning ? 'animate-spin-reverse-slow' : 'animate-spin-reverse-slow'}`}
              style={{ animationDuration: isTimerRunning ? '10s' : '60s' }}
            />

            {/* Pulsing Energy Core */}
            <fm.div 
              animate={{ 
                scale: isTimerRunning ? [1, 1.08, 1] : [1, 1.03, 1],
                opacity: isTimerRunning ? [0.7, 1, 0.7] : 0.5
              }}
              transition={{ 
                repeat: Infinity, 
                duration: isTimerRunning ? 1.5 : 4,
                ease: "easeInOut"
              }}
              className="absolute w-[50%] h-[50%] rounded-full bg-gradient-to-tr from-blue-600/30 to-cyan-400/40 border border-cyan-400/30 flex items-center justify-center shadow-glow-cyan"
              style={{
                boxShadow: isTimerRunning 
                  ? `0 0 35px rgba(34, 211, 238, ${0.4 + (coreEnergy / 200)}), inset 0 0 15px rgba(34, 211, 238, 0.2)`
                  : '0 0 15px rgba(59, 130, 246, 0.2)',
                borderColor: isTimerRunning ? 'rgba(34, 211, 238, 0.5)' : 'rgba(59, 130, 246, 0.3)'
              }}
            >
              {/* Inner Glowing Orb */}
              <div 
                className="w-8 h-8 rounded-full bg-cyan-400 transition-all duration-500 shadow-[0_0_20px_#22d3ee]" 
                style={{
                  opacity: 0.6 + (coreEnergy / 250),
                  transform: `scale(${isTimerRunning ? 1.15 : 1})`,
                  backgroundColor: coreEnergy >= 75 ? '#34d399' : '#22d3ee', // turns emerald when fully charged
                  boxShadow: coreEnergy >= 75 ? '0 0 25px #34d399' : '0 0 20px #22d3ee'
                }}
              />
            </fm.div>

            {/* Glowing Particle Accents */}
            <div className="absolute w-3 h-3 bg-cyan-400/40 rounded-full blur-[2px] top-6 left-12 animate-pulse" />
            <div className="absolute w-2 h-2 bg-blue-500/50 rounded-full blur-[1px] bottom-10 right-16 animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          {/* Clock Timer Layout */}
          <div className="flex flex-col items-center gap-4">
            
            {/* Focus Session Dropdown Selector */}
            <div className="relative">
              <button
                onClick={() => setTimerDropdownOpen(!timerDropdownOpen)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/5 bg-neutral-900/40 hover:bg-neutral-900/80 transition-all duration-300 text-xs text-neutral-400 hover:text-white"
              >
                <span>{formatTime(selectedDuration)} Session</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-300" style={{ transform: timerDropdownOpen ? 'rotate(180deg)' : 'none' }} />
              </button>

              <AnimatePresence>
                {timerDropdownOpen && (
                  <fm.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute z-20 left-1/2 -translate-x-1/2 mt-2 w-40 glass-panel border border-white/10 rounded-xl p-1.5 shadow-glass"
                  >
                    {durationOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleSelectDuration(opt.value)}
                        className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors ${
                          selectedDuration === opt.value 
                            ? 'bg-cyan-500/20 text-cyan-400 font-semibold' 
                            : 'hover:bg-white/5 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </fm.div>
                )}
              </AnimatePresence>
            </div>

            {/* Giant Razor-Thin Typography Clock */}
            <h2 className="text-7xl font-extralight tracking-widest text-white font-mono select-none my-2">
              {formatTime(timeLeft)}
            </h2>

            {/* Timer Actions */}
            <div className="flex items-center gap-4 mt-2">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className={`flex items-center justify-center w-14 h-14 rounded-full border transition-all duration-300 ${
                  isTimerRunning 
                    ? 'border-amber-500/30 bg-amber-950/20 text-amber-400 hover:bg-amber-500 hover:text-black shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                    : 'border-cyan-400/30 bg-cyan-950/20 text-cyan-400 hover:bg-cyan-400 hover:text-black shadow-glow-cyan'
                }`}
              >
                {isTimerRunning ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
              </button>

              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimeLeft(selectedDuration);
                }}
                className="flex items-center justify-center w-12 h-12 rounded-full border border-white/5 bg-neutral-900/40 hover:border-neutral-500/30 text-neutral-400 hover:text-white transition-all duration-300"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            
          </div>
        </section>

        {/* RIGHT COLUMN: Daily Task List (5 Cols) */}
        <section className="lg:col-span-5 glass-panel rounded-2xl border border-white/10 p-6 shadow-glass flex flex-col min-h-[550px] relative overflow-hidden">
          
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

          {/* Section Header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-black tracking-tight text-white">Daily Tasks</h3>
              <p className="text-xs text-neutral-500">Finish focus blocks to clear them.</p>
            </div>
            <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-neutral-400 font-mono">
              {tasks.filter(t => !t.is_completed).length} Pending
            </span>
          </div>

          {/* Add Task Input Form */}
          <form onSubmit={handleAddTask} className="flex gap-2 mb-6">
            <input
              type="text"
              required
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add code task..."
              className="flex-1 glass-input rounded-xl px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="flex items-center justify-center p-3 rounded-xl bg-cyan-400 text-black hover:bg-cyan-300 transition-all duration-300 shadow-glow-cyan hover:shadow-glow-cyan-lg"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </button>
          </form>

          {/* Task List Container */}
          <div className="flex-1 overflow-y-auto max-h-[360px] pr-1 scrollbar-thin">
            {loadingTasks ? (
              <div className="flex flex-col items-center justify-center h-48 gap-2">
                <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-neutral-500">Fetching sync nodes...</span>
              </div>
            ) : tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center border border-dashed border-white/5 rounded-xl bg-neutral-900/10">
                <p className="text-sm text-neutral-500">No tasks for today.</p>
                <p className="text-xs text-neutral-600 mt-1">Get loaded, write something.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {tasks.map((task) => (
                    <fm.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ 
                        type: 'spring', 
                        stiffness: 500, 
                        damping: 30,
                        mass: 0.8
                      }}
                      className={`group relative flex items-center justify-between p-3.5 rounded-xl border transition-all duration-300 ${
                        task.is_completed
                          ? 'border-white/5 bg-neutral-950/20 opacity-40'
                          : 'border-white/5 bg-neutral-900/40 hover:border-cyan-500/20 hover:bg-neutral-900/60'
                      }`}
                    >
                      {/* Left Side: Checkbox & Text */}
                      <button
                        onClick={() => handleToggleTask(task)}
                        className="flex items-center gap-3 text-left flex-1"
                      >
                        {task.is_completed ? (
                          <CheckCircle className="w-5 h-5 text-cyan-400 shrink-0 filter drop-shadow-[0_0_4px_#22d3ee]" />
                        ) : (
                          <Circle className="w-5 h-5 text-neutral-600 group-hover:text-cyan-400 transition-colors shrink-0" />
                        )}
                        
                        <div className="relative">
                          <span className={`text-sm tracking-wide ${task.is_completed ? 'text-neutral-500' : 'text-neutral-200'}`}>
                            {task.title}
                          </span>
                          
                          {/* Smooth strike-through line for completion */}
                          <AnimatePresence>
                            {task.is_completed && (
                              <fm.span
                                initial={{ width: 0 }}
                                animate={{ width: '100%' }}
                                exit={{ width: 0 }}
                                className="absolute left-0 top-1/2 -translate-y-1/2 h-[1px] bg-neutral-600 shadow-[0_0_4px_rgba(34,211,238,0.5)]"
                              />
                            )}
                          </AnimatePresence>
                        </div>
                      </button>

                      {/* Right Side: Delete Button */}
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-950/20 hover:text-red-400 text-neutral-600 transition-all duration-300 ml-2"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </fm.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Footer notes */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 mt-auto border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-600 gap-4">
        <span>© {new Date().getFullYear()} Ralix. Engineered for hyper-focus.</span>
        <div className="flex gap-4">
          <Link href="/terms" className="hover:text-neutral-400 transition-colors duration-300">Terms</Link>
          <span className="text-neutral-800">|</span>
          <Link href="/privacy" className="hover:text-neutral-400 transition-colors duration-300">Privacy</Link>
        </div>
      </footer>

      {/* Premium Account Security Password Setup Overlay Modal */}
      <AnimatePresence>
        {hasPassword === false && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
            <fm.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel w-full max-w-md rounded-2xl border border-white/10 p-8 shadow-glass relative overflow-hidden"
            >
              {/* Top colored aesthetic bar */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 shadow-[0_1px_10px_rgba(34,211,238,0.5)]" />
              
              <div className="flex flex-col items-center text-center">
                <RalixLogo size="md" className="mb-4 animate-pulse" />
                <h2 className="text-xl font-black tracking-tight text-white mb-2">
                  Secure Your Account
                </h2>
                <p className="text-xs text-neutral-400 mb-6">
                  Set a password for <span className="text-neutral-200 font-semibold">{userEmail}</span> to prevent others from using your license.
                </p>

                <form onSubmit={handleCreatePassword} className="w-full space-y-4 text-left">
                  {/* New Password */}
                  <div className="relative">
                    <input
                      type={showSetupPwd ? "text" : "password"}
                      required
                      value={setupPassword}
                      onChange={(e) => {
                        setSetupPassword(e.target.value);
                        if (setupError) setSetupError('');
                      }}
                      placeholder="Choose Password (min. 6 chars)"
                      disabled={setupLoading}
                      className="w-full glass-input rounded-xl py-3 pl-4 pr-11 text-xs focus:outline-none h-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSetupPwd(!showSetupPwd)}
                      className="absolute right-3.5 top-3 text-neutral-500 hover:text-cyan-400 transition-colors focus:outline-none"
                    >
                      {showSetupPwd ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Confirm Password */}
                  <div className="relative">
                    <input
                      type={showSetupConfirmPwd ? "text" : "password"}
                      required
                      value={setupConfirmPassword}
                      onChange={(e) => {
                        setSetupConfirmPassword(e.target.value);
                        if (setupError) setSetupError('');
                      }}
                      placeholder="Repeat Password"
                      disabled={setupLoading}
                      className="w-full glass-input rounded-xl py-3 pl-4 pr-11 text-xs focus:outline-none h-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSetupConfirmPwd(!showSetupConfirmPwd)}
                      className="absolute right-3.5 top-3 text-neutral-500 hover:text-cyan-400 transition-colors focus:outline-none"
                    >
                      {showSetupConfirmPwd ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {setupError && (
                    <div className="bg-red-950/40 border border-red-500/20 text-red-400 text-[10px] px-3.5 py-2.5 rounded-lg">
                      {setupError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={setupLoading}
                    className="w-full relative flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 py-3 text-xs font-bold text-black shadow-glow-cyan"
                  >
                    Save & Lock In
                  </button>
                </form>
              </div>
            </fm.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
