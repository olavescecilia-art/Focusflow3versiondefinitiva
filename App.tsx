
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Task, 
  Category, 
  Routine, 
  SessionTask, 
  HistoryEntry, 
  User,
  PriorityQuadrant
} from './types';
import { INITIAL_TASKS, INITIAL_CATEGORIES, INITIAL_ROUTINES } from './constants';
import HomeView from './HomeView';
import LibraryView from './LibraryView';
import PlayerView from './PlayerView';
import MatrixView from './MatrixView';
import StatsView from './StatsView';
import CalendarView from './CalendarView';

const APP_DATA_KEY = 'miAppDatos';

const App: React.FC = () => {
  // 1. CARGA INICIAL
  const [appData, setAppData] = useState(() => {
    const saved = localStorage.getItem(APP_DATA_KEY);
    if (saved) return JSON.parse(saved);
    return {
      user: { id: 'default', name: 'Usuario Focus', email: '' },
      tasks: INITIAL_TASKS,
      categories: INITIAL_CATEGORIES,
      routines: INITIAL_ROUTINES,
      history: []
    };
  });

  const [activeTab, setActiveTab] = useState<'today' | 'library' | 'matrix' | 'stats' | 'calendar'>('today');
  
  const [activeSession, setActiveSession] = useState<SessionTask[] | null>(null);
  const [sessionName, setSessionName] = useState<string>('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [currentTaskElapsed, setCurrentTaskElapsed] = useState(0);
  const [totalSessionElapsed, setTotalSessionElapsed] = useState(0);
  const [lastTickTimestamp, setLastTickTimestamp] = useState<number | null>(null);

  const [lastSaved, setLastSaved] = useState<string>(new Date().toLocaleTimeString());

  // 2. GUARDADO INMEDIATO
  useEffect(() => {
    localStorage.setItem(APP_DATA_KEY, JSON.stringify(appData));
    setLastSaved(new Date().toLocaleTimeString());
  }, [appData]);

  useEffect(() => {
    let interval: any;
    if (activeSession && !isPaused) {
      setLastTickTimestamp(Date.now());
      interval = setInterval(() => {
        const now = Date.now();
        setLastTickTimestamp(prev => {
          if (prev) {
            const deltaMs = now - prev;
            const deltaSec = Math.floor(deltaMs / 1000);
            
            if (deltaSec >= 1) {
              setTimeLeft(t => Math.max(0, t - deltaSec));
              setCurrentTaskElapsed(e => e + deltaSec);
              setTotalSessionElapsed(s => s + deltaSec);
              return now - (deltaMs % 1000); // Keep the remainder for sub-second accuracy if needed, but simple now is fine
            }
          } else {
            return now;
          }
          return prev;
        });
      }, 1000);
    } else {
      setLastTickTimestamp(null);
    }
    return () => clearInterval(interval);
  }, [activeSession, isPaused]);

  // Handle visibility change to sync timer when returning to app
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && activeSession && !isPaused && lastTickTimestamp) {
        const now = Date.now();
        const deltaSec = Math.floor((now - lastTickTimestamp) / 1000);
        if (deltaSec > 0) {
          setTimeLeft(t => Math.max(0, t - deltaSec));
          setCurrentTaskElapsed(e => e + deltaSec);
          setTotalSessionElapsed(s => s + deltaSec);
          setLastTickTimestamp(now);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [activeSession, isPaused, lastTickTimestamp]);

  // Load session from localStorage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('focusFlow_activeSession');
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        setActiveSession(parsed.activeSession);
        setSessionName(parsed.sessionName || '');
        setCurrentIndex(parsed.currentIndex || 0);
        setTimeLeft(parsed.timeLeft || 0);
        setIsPaused(true); // Always start paused for safety
        setCurrentTaskElapsed(parsed.currentTaskElapsed || 0);
        setTotalSessionElapsed(parsed.totalSessionElapsed || 0);
        
        // If it was running, calculate how much time passed
        if (!parsed.isPaused && parsed.lastTickTimestamp) {
          const passed = Math.floor((Date.now() - parsed.lastTickTimestamp) / 1000);
          if (passed > 0) {
            setTimeLeft(t => Math.max(0, (parsed.timeLeft || 0) - passed));
            setCurrentTaskElapsed(e => (parsed.currentTaskElapsed || 0) + passed);
            setTotalSessionElapsed(s => (parsed.totalSessionElapsed || 0) + passed);
          }
        }
      } catch (e) {
        console.error("Error loading saved session", e);
      }
    }
  }, []);

  // Save session to localStorage
  useEffect(() => {
    if (activeSession) {
      const sessionData = {
        activeSession,
        sessionName,
        currentIndex,
        timeLeft,
        isPaused,
        currentTaskElapsed,
        totalSessionElapsed,
        lastTickTimestamp: Date.now()
      };
      localStorage.setItem('focusFlow_activeSession', JSON.stringify(sessionData));
    } else {
      localStorage.removeItem('focusFlow_activeSession');
    }
  }, [activeSession, sessionName, currentIndex, timeLeft, isPaused, currentTaskElapsed, totalSessionElapsed]);

  // Handle timer completion and notifications
  useEffect(() => {
    if (activeSession && timeLeft === 0 && !isPaused) {
      // Send notification if possible
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("¡Misión Cumplida!", {
          body: `Has terminado: ${activeSession[currentIndex].name}`,
          icon: "https://picsum.photos/seed/focus/128/128"
        });
      }
      
      // Play a sound if needed (already handled by player logic usually, but here for background)
      const audio = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
      audio.volume = 0.5;
      // audio.play().catch(() => {}); // Optional: might be annoying if multiple sounds play
    }
  }, [timeLeft, activeSession, currentIndex, isPaused]);

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const updateAppData = useCallback((updates: Partial<typeof appData>) => {
    setAppData(prev => ({ ...prev, ...updates }));
  }, []);

  const startSession = useCallback((sessionTasks: Task[], name: string = 'Sesión de Enfoque') => {
    if (sessionTasks.length === 0) return;
    const initialized: SessionTask[] = sessionTasks.map(t => ({
      ...t,
      actualDuration: 0,
      status: 'pending'
    }));
    setActiveSession(initialized);
    setSessionName(name);
    setCurrentIndex(0);
    setTimeLeft(initialized[0]?.estimatedDuration || 0);
    setCurrentTaskElapsed(0);
    setTotalSessionElapsed(0);
    setIsPaused(false);
    setIsMinimized(false);
  }, []);

  const finishSession = useCallback((finalSessionTasks?: SessionTask[]) => {
    const sessionToSave = finalSessionTasks || activeSession;
    
    if (sessionToSave && sessionToSave.length > 0) {
      const updatedSession = [...sessionToSave];
      if (updatedSession[currentIndex] && updatedSession[currentIndex].status === 'pending') {
        updatedSession[currentIndex].actualDuration = currentTaskElapsed;
        if (timeLeft < 15) updatedSession[currentIndex].status = 'completed';
      }

      const totalEst = updatedSession.reduce((acc, t) => acc + t.estimatedDuration, 0);
      const totalAct = updatedSession.reduce((acc, t) => acc + (t.actualDuration || 0), 0);
      
      const newHistoryEntry: HistoryEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        totalEstimated: totalEst,
        totalActual: totalAct,
        tasks: updatedSession.map(t => ({
          taskId: t.id,
          estimated: t.estimatedDuration,
          actual: t.actualDuration,
          categoryId: t.categoryId,
          status: t.status
        }))
      };

      const newTasks = appData.tasks.map(t => {
        const sessionUpdate = updatedSession.find(st => st.id === t.id);
        if (sessionUpdate && sessionUpdate.status === 'completed') {
          if (t.recurrence === 'once') {
            return { ...t, completed: true, lastCompletedAt: new Date().toISOString() };
          } else {
            const nextDate = new Date();
            if (t.recurrence === 'daily') nextDate.setDate(nextDate.getDate() + 1);
            else if (t.recurrence === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
            else if (t.recurrence === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
            
            const timePart = t.scheduledAt?.split('T')[1] || "09:00";
            return { 
              ...t, 
              scheduledAt: `${nextDate.toISOString().split('T')[0]}T${timePart}`,
              completed: false, 
              lastCompletedAt: new Date().toISOString()
            };
          }
        }
        return t;
      });

      updateAppData({
        history: [newHistoryEntry, ...appData.history],
        tasks: newTasks
      });
    }
    
    setActiveSession(null);
    setIsMinimized(false);
    setIsPaused(true);
  }, [activeSession, currentIndex, currentTaskElapsed, timeLeft, appData.tasks, appData.history, updateAppData]);

  const nextTask = useCallback((skipped: boolean = false) => {
    if (!activeSession) return;
    const updated = [...activeSession];
    updated[currentIndex].status = skipped ? 'skipped' : 'completed';
    updated[currentIndex].actualDuration = currentTaskElapsed;
    
    if (currentIndex < activeSession.length - 1) {
      const nextIdx = currentIndex + 1;
      setActiveSession(updated);
      setCurrentIndex(nextIdx);
      setTimeLeft(activeSession[nextIdx].estimatedDuration);
      setCurrentTaskElapsed(0);
    } else {
      finishSession(updated);
    }
  }, [activeSession, currentIndex, currentTaskElapsed, finishSession]);

  // Handlers CRUD Tareas
  const handleCreateTask = (newTask: Task) => updateAppData({ tasks: [newTask, ...appData.tasks] });
  const handleUpdateTask = (updatedTask: Task) => updateAppData({ tasks: appData.tasks.map(t => t.id === updatedTask.id ? updatedTask : t) });
  const handleDeleteTask = (taskId: string) => updateAppData({ tasks: appData.tasks.filter(t => t.id !== taskId) });
  
  // Nuevo: Solo quita de la vista de hoy pero mantiene en biblioteca
  const handleUnscheduleTask = (taskId: string) => {
    updateAppData({ 
      tasks: appData.tasks.map(t => t.id === taskId ? { ...t, scheduledAt: undefined } : t) 
    });
  };

  const handleToggleCompletion = (taskId: string) => {
    const task = appData.tasks.find(t => t.id === taskId);
    if (!task) return;

    const isMarkingComplete = !task.completed;
    
    // Si estamos marcando como completada, registramos en el historial para las estadísticas
    if (isMarkingComplete) {
      const newHistoryEntry: HistoryEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        totalEstimated: task.estimatedDuration,
        totalActual: 0, // 0 porque fue manual, pero cuenta como tarea realizada
        tasks: [{
          taskId: task.id,
          estimated: task.estimatedDuration,
          actual: 0,
          categoryId: task.categoryId,
          status: 'completed'
        }]
      };

      const newTasks = appData.tasks.map(t => {
        if (t.id === taskId) {
          if (t.recurrence === 'once') {
            return { ...t, completed: true, lastCompletedAt: new Date().toISOString() };
          } else {
            // Lógica de recurrencia para manual
            const nextDate = new Date();
            if (t.recurrence === 'daily') nextDate.setDate(nextDate.getDate() + 1);
            else if (t.recurrence === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
            else if (t.recurrence === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
            
            const timePart = t.scheduledAt?.split('T')[1] || "09:00";
            return { 
              ...t, 
              scheduledAt: `${nextDate.toISOString().split('T')[0]}T${timePart}`,
              completed: false, 
              lastCompletedAt: new Date().toISOString()
            };
          }
        }
        return t;
      });

      updateAppData({
        history: [newHistoryEntry, ...appData.history],
        tasks: newTasks
      });
    } else {
      // Si estamos desmarcando, solo actualizamos el estado
      updateAppData({ 
        tasks: appData.tasks.map(t => t.id === taskId ? { ...t, completed: false } : t) 
      });
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(appData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `focus_flow_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.tasks && parsed.categories && parsed.history) {
          updateAppData(parsed);
          alert('¡Datos importados correctamente!');
        } else {
          alert('El archivo no parece ser una copia de seguridad válida de Focus Flow.');
        }
      } catch (err) {
        alert('Error al leer el archivo. Asegúrate de que sea un archivo .json válido.');
      }
    };
    reader.readAsText(file);
  };

  const handleSetRoutines = (newRoutines: Routine[] | ((prev: Routine[]) => Routine[])) => {
    const updated = typeof newRoutines === 'function' ? newRoutines(appData.routines) : newRoutines;
    updateAppData({ routines: updated });
  };

  const handleScheduleRoutine = (routine: Routine, dateStr: string) => {
    updateAppData({ 
      routines: appData.routines.map(r => r.id === routine.id ? { ...r, scheduledAt: dateStr } : r) 
    });
  };

  const renderContent = () => {
    if (activeSession && !isMinimized) {
      return (
        <PlayerView 
          session={activeSession} 
          sessionName={sessionName}
          setSession={setActiveSession}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
          timeLeft={timeLeft}
          setTimeLeft={setTimeLeft}
          currentTaskElapsed={currentTaskElapsed}
          setCurrentTaskElapsed={setCurrentTaskElapsed}
          totalSessionElapsed={totalSessionElapsed}
          isPaused={isPaused}
          setIsPaused={setIsPaused}
          onClose={() => setIsMinimized(true)}
          onNext={() => nextTask(false)}
          onSkip={() => nextTask(true)}
          onFinish={() => finishSession()}
          categories={appData.categories}
        />
      );
    }

    switch (activeTab) {
      case 'today': 
        return <HomeView 
          user={appData.user} 
          tasks={appData.tasks} 
          categories={appData.categories} 
          routines={appData.routines} 
          onStartSession={(tasks, name) => startSession(tasks, name)} 
          onLogout={() => updateAppData({ user: { id: 'default', name: 'Enfocado/a', email: '' } })} 
          onCreateTask={handleCreateTask} 
          onUpdateTask={handleUpdateTask} 
          onDeleteTask={handleUnscheduleTask} // Cambiado a Unschedule para HomeView
          onToggleCompletion={handleToggleCompletion} 
          onScheduleRoutine={handleScheduleRoutine} 
        />;
      case 'library': 
        return <LibraryView 
          tasks={appData.tasks} 
          categories={appData.categories} 
          routines={appData.routines} 
          setRoutines={handleSetRoutines} 
          onStartRoutine={(r) => startSession(appData.tasks.filter(t => r.taskIds.includes(t.id)), r.name)} 
          onCreateTask={handleCreateTask} 
          onUpdateTask={handleUpdateTask} 
          onDeleteTask={handleDeleteTask} // Mantiene hard delete en LibraryView
          onAddCategory={(cat) => {
            const exists = appData.categories.find(c => c.id === cat.id);
            if (exists) {
              updateAppData({ categories: appData.categories.map(c => c.id === cat.id ? cat : c) });
            } else {
              updateAppData({ categories: [...appData.categories, cat] });
            }
          }} 
          onDeleteCategory={(id) => updateAppData({ categories: appData.categories.filter(c => c.id !== id) })} 
          onScheduleRoutine={handleScheduleRoutine} 
        />;
      case 'matrix': 
        return <MatrixView 
          tasks={appData.tasks} 
          onStartTask={(t) => startSession([t], t.name)}
          priorityTasks={[]} 
          setPriorityTasks={() => {}} 
        />;
      case 'stats': 
        return <StatsView 
          history={appData.history} 
          categories={appData.categories} 
          tasks={appData.tasks} 
          onDeleteHistoryEntry={(id) => updateAppData({ history: appData.history.filter(h => h.id !== id) })} 
          onExportData={handleExportData}
          onImportData={handleImportData}
          lastSaved={lastSaved}
        />;
      case 'calendar': 
        return <CalendarView 
          tasks={appData.tasks} 
          setTasks={(updated) => {
            if (typeof updated === 'function') {
               updateAppData({ tasks: updated(appData.tasks) });
            } else {
               updateAppData({ tasks: updated });
            }
          }} 
          categories={appData.categories} 
        />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto relative flex flex-col shadow-2xl bg-[#F5F1ED] overflow-hidden">
      <div className="flex-1 overflow-y-auto scroll-hide">
        {renderContent()}
      </div>

      {activeSession && isMinimized && (
        <div 
          onClick={() => setIsMinimized(false)}
          className="fixed bottom-24 left-4 right-4 bg-white/95 backdrop-blur-2xl border border-[#A8BC9E]/30 p-4 rounded-[2rem] flex items-center gap-3 shadow-2xl z-[100] cursor-pointer animate-bounce-subtle"
        >
          <div className="w-12 h-12 rounded-full border-2 border-[#A8BC9E] flex items-center justify-center text-[#A8BC9E] font-bold text-xs tabular-nums flex-shrink-0">
            {Math.floor(timeLeft / 60)}m
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-bold text-[#4A443F] truncate">{activeSession[currentIndex]?.name}</p>
            <p className="text-[10px] text-[#A8BC9E] uppercase font-bold tracking-widest animate-pulse">Misión Activa</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); setIsPaused(!isPaused); }}
              className="w-11 h-11 flex items-center justify-center rounded-full bg-[#A8BC9E] text-white shadow-sm"
            >
              <span className="material-symbols-rounded">{isPaused ? 'play_arrow' : 'pause'}</span>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); nextTask(false); }}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[#E8F1E5] text-[#8BA88E]"
            >
              <span className="material-symbols-rounded !text-lg">done</span>
            </button>
          </div>
        </div>
      )}

      {!(activeSession && !isMinimized) && (
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/90 backdrop-blur-xl border-t border-[#EFE9E1] px-6 py-5 flex justify-around items-center z-50 rounded-t-[3rem]">
          <TabButton icon="home" label="Ahora" active={activeTab === 'today'} onClick={() => setActiveTab('today')} />
          <TabButton icon="library_books" label="Biblioteca" active={activeTab === 'library'} onClick={() => setActiveTab('library')} />
          <TabButton icon="grid_view" label="Matriz" active={activeTab === 'matrix'} onClick={() => setActiveTab('matrix')} />
          <TabButton icon="calendar_today" label="Planes" active={activeTab === 'calendar'} onClick={() => setActiveTab('calendar')} />
          <TabButton icon="insights" label="Stats" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
        </nav>
      )}
    </div>
  );
};

const TabButton: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all flex-1 ${active ? 'text-[#8BA88E]' : 'text-[#968E86] opacity-40'}`}>
    <span className="material-symbols-rounded">{icon}</span>
    <span className="text-[9px] font-bold uppercase">{label}</span>
  </button>
);

export default App;
