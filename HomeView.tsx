
import React, { useState, useEffect } from 'react';
import { Task, Category, User, PriorityQuadrant, RecurrenceType, Routine } from './types';

interface HomeViewProps {
  user: User;
  tasks: Task[];
  categories: Category[];
  routines: Routine[];
  onStartSession: (tasks: Task[], name?: string) => void;
  onLogout: () => void;
  onCreateTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleCompletion: (taskId: string) => void;
  onScheduleRoutine: (routine: Routine, date: string) => void;
}

const HomeView: React.FC<HomeViewProps> = ({ 
  user, tasks, categories, routines, onStartSession, onCreateTask, onUpdateTask, onDeleteTask, onToggleCompletion, onScheduleRoutine 
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [sessionName, setSessionName] = useState('Mi Sesión de Enfoque');
  const [showFormModal, setShowFormModal] = useState(false);
  const [showRoutinePicker, setShowRoutinePicker] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());

  // Reloj Digital y Fecha Actual
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  const toggleTask = (taskId: string) => {
    const next = new Set(selectedTaskIds);
    if (next.has(taskId)) next.delete(taskId);
    else next.add(taskId);
    setSelectedTaskIds(next);
  };

  // Form State
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(25);
  const [category, setCategory] = useState(categories[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toLocaleTimeString('es-ES', { hour12: false, hour: '2-digit', minute: '2-digit' }));
  const [quadrant, setQuadrant] = useState<PriorityQuadrant>(PriorityQuadrant.DO_FIRST);
  const [recurrence, setRecurrence] = useState<RecurrenceType>('once');

  const [isScheduled, setIsScheduled] = useState(true);

  const resetForm = () => {
    setName('');
    setDuration(25);
    setCategory(categories[0]?.id || '');
    setDate(new Date().toISOString().split('T')[0]);
    setTime(new Date().toLocaleTimeString('es-ES', { hour12: false, hour: '2-digit', minute: '2-digit' }));
    setQuadrant(PriorityQuadrant.DO_FIRST);
    setRecurrence('once');
    setEditingTask(null);
    setIsScheduled(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setName(task.name);
    setDuration(Math.floor(task.estimatedDuration / 60));
    setCategory(task.categoryId);
    setQuadrant(task.quadrant);
    setRecurrence(task.recurrence);
    if (task.scheduledAt) {
      const [d, t] = task.scheduledAt.split('T');
      setDate(d);
      setTime(t.substring(0, 5));
      setIsScheduled(true);
    } else {
      setIsScheduled(false);
    }
    setShowFormModal(true);
  };

  const handleSave = () => {
    if (!name) return;
    const taskData: Task = {
      id: editingTask ? editingTask.id : Date.now().toString(),
      name,
      estimatedDuration: duration * 60,
      categoryId: category,
      quadrant: quadrant,
      recurrence: recurrence,
      scheduledAt: isScheduled ? `${date}T${time}` : undefined,
      completed: editingTask ? editingTask.completed : false
    };

    if (editingTask) onUpdateTask(taskData);
    else onCreateTask(taskData);
    setShowFormModal(false);
    resetForm();
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekStr = nextWeek.toISOString().split('T')[0];

  const todayTasks = tasks.filter(t => t.scheduledAt?.startsWith(todayStr));
  const todayRoutines = routines.filter(r => r.scheduledAt === todayStr);
  
  const upcomingTasks = tasks.filter(t => {
    if (!t.scheduledAt) return false;
    const taskDate = t.scheduledAt.split('T')[0];
    return taskDate > todayStr && taskDate <= nextWeekStr;
  });

  const getQuadrantInfo = (q: PriorityQuadrant) => {
    switch (q) {
      case PriorityQuadrant.DO_FIRST: return { label: 'Urgente / Imp.', color: '#FCA5A5', icon: 'bolt' };
      case PriorityQuadrant.SCHEDULE: return { label: 'Importante', color: '#8BA88E', icon: 'calendar_month' };
      case PriorityQuadrant.DELEGATE: return { label: 'Urgente', color: '#978FCF', icon: 'person_add' };
      case PriorityQuadrant.ELIMINATE: return { label: 'No prioritario', color: '#D4A381', icon: 'delete_outline' };
    }
  };

  return (
    <div className="p-7 pb-40">
      <header className="mb-10 flex justify-between items-start animate-fade-in">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
             <span className="w-2 h-2 rounded-full bg-[#A8BC9E] animate-pulse"></span>
             <p className="text-[13px] font-bold text-[#A8BC9E] uppercase tracking-widest">{formatTime(currentTime)}</p>
          </div>
          <h1 className="text-3xl font-bold text-[#4A443F] leading-none mb-1">{user.name}</h1>
          <p className="text-[12px] font-medium text-[#968E86] capitalize">{formatDate(currentTime)}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowRoutinePicker(true)} className="w-12 h-12 rounded-full bg-white flex items-center justify-center border border-[#EFE9E1] shadow-sm text-[#8BA88E] active:scale-90 transition-all">
            <span className="material-symbols-rounded">auto_awesome_motion</span>
          </button>
          <button onClick={() => { resetForm(); setShowFormModal(true); }} className="w-12 h-12 rounded-full bg-[#4A443F] flex items-center justify-center shadow-lg text-white active:scale-90 transition-all">
            <span className="material-symbols-rounded">add</span>
          </button>
        </div>
      </header>

      {/* Acciones Rápidas */}
      <section className="mb-10 bg-white rounded-[2.5rem] p-8 border border-[#EFE9E1] shadow-xl relative overflow-hidden transition-all hover:shadow-2xl">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-[#C98A7D]"></div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C98A7D]">Plan Actual</span>
        </div>
        <h2 className="text-2xl font-bold mb-8 text-[#4A443F]">Sincroniza tu flujo</h2>
        <div className="space-y-3">
          <button 
            onClick={() => onStartSession(todayTasks.filter(t => !t.completed).slice(0, 5), 'Focus Sugerido')}
            className="w-full bg-[#A8BC9E] text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-95 shadow-lg"
          >
            <span className="material-symbols-rounded">bolt</span>
            <span>Focus Sugerido</span>
          </button>
          <button 
            onClick={() => setShowPicker(true)}
            className="w-full bg-white text-[#4A443F] border-2 border-[#EFE9E1] py-5 rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-95"
          >
            <span className="material-symbols-rounded">checklist</span>
            <span>Personalizar Sesión</span>
          </button>
        </div>
      </section>

      {/* Lista de Misiones del Día */}
      <section className="animate-fade-in mb-10">
        <div className="flex items-center justify-between mb-6 px-1">
          <h3 className="text-lg font-bold text-[#4A443F]">Misiones para Hoy</h3>
          <span className="text-[10px] font-bold text-[#A8BC9E] bg-[#E8F1E5] px-2 py-0.5 rounded-full">{todayTasks.length}</span>
        </div>
        
        <div className="space-y-4">
          {todayTasks.length === 0 && todayRoutines.length === 0 ? (
            <div className="text-center py-10 italic text-[#968E86] bg-white/40 rounded-[2.5rem] border border-dashed border-[#EFE9E1]">
              <p>No tienes nada programado para hoy.</p>
              <button onClick={() => setShowRoutinePicker(true)} className="text-[#A8BC9E] font-bold text-xs mt-2 uppercase tracking-widest underline">Añadir hábito o rutina</button>
            </div>
          ) : (
            <>
              {todayTasks.map(task => {
                const cat = categories.find(c => c.id === task.categoryId);
                const qInfo = getQuadrantInfo(task.quadrant);
                return (
                  <div key={task.id} className={`bg-white p-4 rounded-3xl border border-[#EFE9E1] flex items-center gap-4 shadow-sm transition-opacity ${task.completed ? 'opacity-40' : ''}`}>
                    <button 
                      onClick={() => onToggleCompletion(task.id)}
                      className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center flex-shrink-0 ${task.completed ? 'bg-[#A8BC9E] border-[#A8BC9E]' : 'border-[#D7C9B8]'}`}
                    >
                      {task.completed && <span className="material-symbols-rounded !text-[10px] text-white">check</span>}
                    </button>
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cat?.color || '#F5F1ED' }}>
                      <span className="material-symbols-rounded !text-xl">{cat?.icon || 'task'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`text-[15px] font-bold text-[#4A443F] truncate ${task.completed ? 'line-through opacity-50' : ''}`}>{task.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[8px] px-1.5 py-0.5 rounded-full text-white font-bold uppercase tracking-widest" style={{ backgroundColor: qInfo.color }}>{qInfo.label}</span>
                        <p className="text-[10px] text-[#968E86] font-bold">{Math.floor(task.estimatedDuration / 60)} min</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => handleEditTask(task)}
                        className="w-8 h-8 flex items-center justify-center text-[#D7C9B8] hover:text-[#4A443F] active:scale-90 transition-all"
                      >
                        <span className="material-symbols-rounded !text-lg">edit</span>
                      </button>
                      <button 
                        onClick={() => onDeleteTask(task.id)}
                        className="w-8 h-8 flex items-center justify-center text-red-200 hover:text-red-400 active:scale-90 transition-all"
                      >
                        <span className="material-symbols-rounded !text-lg">close</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {todayRoutines.length > 0 && (
                <div className="mt-8">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <h3 className="text-lg font-bold text-[#4A443F]">Rutinas del Día</h3>
                    <span className="text-[10px] font-bold text-[#8BA88E] bg-[#E8F1E5] px-2 py-0.5 rounded-full">{todayRoutines.length}</span>
                  </div>
                  <div className="space-y-4">
                    {todayRoutines.map(routine => (
                      <div key={routine.id} className="bg-white p-5 rounded-[2.5rem] border border-[#EFE9E1] shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#F5F1ED] flex items-center justify-center text-[#8BA88E]">
                          <span className="material-symbols-rounded !text-2xl">auto_awesome_motion</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-[#4A443F]">{routine.name}</h4>
                          <p className="text-[10px] text-[#968E86] font-bold uppercase">{routine.taskIds.length} Misiones</p>
                        </div>
                        <button 
                          onClick={() => onStartSession(tasks.filter(t => routine.taskIds.includes(t.id)))}
                          className="w-12 h-12 flex items-center justify-center rounded-full bg-[#E8F1E5] text-[#8BA88E] shadow-sm active:scale-90 transition-all"
                        >
                          <span className="material-symbols-rounded">play_arrow</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Próximamente (Próximos 7 días) */}
      {upcomingTasks.length > 0 && (
        <section className="animate-fade-in mb-10">
          <div className="flex items-center justify-between mb-6 px-1">
            <h3 className="text-lg font-bold text-[#4A443F]">Próximamente</h3>
            <span className="text-[10px] font-bold text-[#968E86] bg-[#EFE9E1] px-2 py-0.5 rounded-full">{upcomingTasks.length}</span>
          </div>
          <div className="space-y-4">
            {upcomingTasks.map(task => {
              const cat = categories.find(c => c.id === task.categoryId);
              const taskDate = new Date(task.scheduledAt!);
              return (
                <div key={task.id} className="bg-white/60 p-4 rounded-3xl border border-[#EFE9E1] flex items-center gap-4 shadow-sm">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cat?.color || '#F5F1ED' }}>
                    <span className="material-symbols-rounded !text-lg">{cat?.icon || 'task'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[14px] font-bold text-[#4A443F] truncate">{task.name}</h4>
                    <p className="text-[9px] text-[#968E86] font-bold uppercase">
                      {taskDate.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })} • {taskDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleEditTask(task)}
                    className="w-8 h-8 flex items-center justify-center text-[#D7C9B8] hover:text-[#4A443F] active:scale-90 transition-all"
                  >
                    <span className="material-symbols-rounded !text-lg">edit</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Modal de Formulario Completo */}
      {showFormModal && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-end">
          <div className="bg-white w-full rounded-t-[3.5rem] p-8 animate-slide-up max-h-[92vh] overflow-y-auto scroll-hide">
            <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold text-[#4A443F] mb-1">{editingTask ? 'Editar Misión' : 'Nueva Misión'}</h2>
            <p className="text-[10px] text-[#A8BC9E] font-bold uppercase tracking-widest mb-6">Se guardará en tu Biblioteca</p>
            
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">¿Qué misión vamos a cumplir?</label>
                <input autoFocus className="w-full bg-[#F5F1ED] p-5 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-[#A8BC9E] transition-all" placeholder="Ej: Terminar presentación..." value={name} onChange={e => setName(e.target.value)} />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Categoría</label>
                <div className="flex gap-2 overflow-x-auto pb-2 scroll-hide">
                  {categories.map(c => (
                    <button key={c.id} onClick={() => setCategory(c.id)} className={`px-4 py-3 rounded-xl flex items-center gap-2 border transition-all flex-shrink-0 ${category === c.id ? 'bg-[#4A443F] text-white border-[#4A443F]' : 'bg-white text-[#4A443F] border-[#EFE9E1]'}`}>
                      <span className="material-symbols-rounded !text-lg">{c.icon}</span>
                      <span className="text-xs font-bold">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Prioridad (Matriz Eisenhower)</label>
                <div className="grid grid-cols-2 gap-2">
                   {[
                     { id: PriorityQuadrant.DO_FIRST, label: 'Urgente / Importante', color: '#FCA5A5' },
                     { id: PriorityQuadrant.SCHEDULE, label: 'Planificar / Imp.', color: '#8BA88E' },
                     { id: PriorityQuadrant.DELEGATE, label: 'Urgente / Delegar', color: '#978FCF' },
                     { id: PriorityQuadrant.ELIMINATE, label: 'No Prioritario', color: '#D4A381' },
                   ].map(q => (
                     <button key={q.id} onClick={() => setQuadrant(q.id)} className={`p-4 rounded-2xl border-2 text-left transition-all ${quadrant === q.id ? 'bg-white border-2' : 'bg-[#F5F1ED] border-transparent'}`} style={{ borderColor: quadrant === q.id ? q.color : 'transparent' }}>
                       <div className="w-2 h-2 rounded-full mb-1" style={{ backgroundColor: q.color }}></div>
                       <p className="text-[10px] font-bold text-[#4A443F]">{q.label}</p>
                     </button>
                   ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Recurrencia</label>
                <div className="flex gap-2">
                   {['once', 'daily', 'weekly', 'monthly'].map(r => (
                     <button key={r} onClick={() => setRecurrence(r as RecurrenceType)} className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase transition-all ${recurrence === r ? 'bg-[#A8BC9E] text-white shadow-md' : 'bg-[#F5F1ED] text-[#968E86]'}`}>
                        {r === 'once' ? 'Una vez' : r === 'daily' ? 'Diario' : r === 'weekly' ? 'Semanal' : 'Mensual'}
                     </button>
                   ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest">Programar para una fecha</label>
                  <button 
                    onClick={() => setIsScheduled(!isScheduled)}
                    className={`w-10 h-5 rounded-full transition-all relative ${isScheduled ? 'bg-[#A8BC9E]' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isScheduled ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>

              {isScheduled && (
                <div className="grid grid-cols-2 gap-4 animate-fade-in">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Fecha</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-[#F5F1ED] p-4 rounded-2xl font-bold outline-none text-xs" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Hora</label>
                    <input type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full bg-[#F5F1ED] p-4 rounded-2xl font-bold outline-none text-xs" />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Duración Estimada (min)</label>
                <div className="flex items-center gap-4 bg-[#F5F1ED] p-4 rounded-2xl">
                  <button onClick={() => setDuration(Math.max(5, duration - 5))} className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#4A443F] shadow-sm"><span className="material-symbols-rounded">remove</span></button>
                  <span className="flex-1 text-center font-bold text-lg">{duration}m</span>
                  <button onClick={() => setDuration(duration + 5)} className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#4A443F] shadow-sm"><span className="material-symbols-rounded">add</span></button>
                </div>
              </div>
            </div>

            <div className="mt-10 space-y-3">
              <button onClick={handleSave} disabled={!name} className="w-full py-5 bg-[#4A443F] text-white rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition-all disabled:opacity-20">Confirmar y Guardar</button>
              <button onClick={() => { setShowFormModal(false); resetForm(); }} className="w-full py-4 text-[#968E86] font-bold text-sm">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Session Customizer Picker */}
      {showPicker && (
        <div className="fixed inset-0 z-[200] bg-[#F5F1ED] p-7 flex flex-col animate-slide-up">
          <header className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-[#4A443F]">Personalizar Sesión</h2>
            <button onClick={() => setShowPicker(false)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm"><span className="material-symbols-rounded">close</span></button>
          </header>
          <div className="flex-1 overflow-y-auto space-y-3 pb-8 scroll-hide">
            <div className="mb-6">
              <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1 mb-2 block">Nombre de la Sesión</label>
              <input 
                className="w-full bg-white p-4 rounded-2xl font-bold outline-none border border-[#EFE9E1] focus:border-[#A8BC9E] transition-all" 
                placeholder="Ej: Sesión de Mañana..." 
                value={sessionName} 
                onChange={e => setSessionName(e.target.value)} 
              />
            </div>
            <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1 mb-2 block">Seleccionar Misiones</label>
            {todayTasks.filter(t => !t.completed).map(t => (
              <div 
                key={t.id} 
                onClick={() => toggleTask(t.id)}
                className={`p-5 rounded-2xl border transition-all flex items-center gap-4 cursor-pointer ${selectedTaskIds.has(t.id) ? 'bg-[#A8BC9E]/10 border-[#A8BC9E]' : 'bg-white border-[#EFE9E1]'}`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selectedTaskIds.has(t.id) ? 'bg-[#A8BC9E] border-[#A8BC9E] text-white' : 'border-[#D7C9B8]'}`}>
                  {selectedTaskIds.has(t.id) && <span className="material-symbols-rounded !text-xs">check</span>}
                </div>
                <div className="flex-1">
                  <p className="font-bold">{t.name}</p>
                  <p className="text-xs text-[#968E86] font-bold">{Math.floor(t.estimatedDuration / 60)} min</p>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={() => {
              const selected = tasks.filter(t => selectedTaskIds.has(t.id));
              if (selected.length > 0) onStartSession(selected, sessionName);
              setShowPicker(false);
            }} 
            disabled={selectedTaskIds.size === 0} 
            className="w-full py-5 rounded-2xl bg-[#4A443F] text-white font-bold disabled:opacity-30 shadow-xl transition-all"
          >
            Comenzar ({selectedTaskIds.size})
          </button>
        </div>
      )}

      {/* Routine Quick Picker */}
      {showRoutinePicker && (
        <div className="fixed inset-0 z-[250] bg-black/40 backdrop-blur-md flex items-end">
          <div className="bg-white w-full rounded-t-[3rem] p-8 animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#4A443F]">Añadir Rutina</h2>
              <button onClick={() => setShowRoutinePicker(false)} className="w-10 h-10 bg-[#F5F1ED] rounded-full flex items-center justify-center"><span className="material-symbols-rounded">close</span></button>
            </div>
            <div className="space-y-4 mb-8">
              {routines.map(r => (
                <button key={r.id} onClick={() => { onScheduleRoutine(r, todayStr); setShowRoutinePicker(false); }} className="w-full bg-[#F5F1ED] p-5 rounded-[2rem] flex items-center gap-4 text-left active:scale-[0.98] transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#8BA88E] shadow-sm">
                    <span className="material-symbols-rounded">auto_awesome_motion</span>
                  </div>
                  <p className="font-bold text-[#4A443F] flex-1">{r.name}</p>
                  <span className="material-symbols-rounded text-[#A8BC9E]">add_circle</span>
                </button>
              ))}
              <div className="pt-4 border-t border-[#EFE9E1]">
                <p className="text-[10px] font-bold text-[#968E86] text-center mb-4 uppercase tracking-widest italic">¿Buscas algo más? Ve a tu Biblioteca</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeView;
