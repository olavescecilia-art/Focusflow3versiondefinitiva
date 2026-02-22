
import React, { useState } from 'react';
import { Task, Category } from './types';

interface CalendarViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  categories: Category[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ tasks, setTasks, categories }) => {
  const [rescheduleTask, setRescheduleTask] = useState<Task | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  // Tomorrow calculation
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // End of Week (Next Sunday)
  const endOfWeek = new Date(now);
  endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
  const endOfWeekStr = endOfWeek.toISOString().split('T')[0];

  // End of Month
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const endOfMonthStr = endOfMonth.toISOString().split('T')[0];

  const overdueTasks = tasks.filter(t => {
    if (!t.scheduledAt || t.completed) return false;
    const date = t.scheduledAt.split('T')[0];
    return date < todayStr;
  });

  const tomorrowTasks = tasks.filter(t => {
    if (!t.scheduledAt || t.completed) return false;
    const date = t.scheduledAt.split('T')[0];
    return date === tomorrowStr;
  });

  const thisWeekTasks = tasks.filter(t => {
    if (!t.scheduledAt || t.completed) return false;
    const date = t.scheduledAt.split('T')[0];
    return date > tomorrowStr && date <= endOfWeekStr;
  });

  const thisMonthTasks = tasks.filter(t => {
    if (!t.scheduledAt || t.completed) return false;
    const date = t.scheduledAt.split('T')[0];
    return date > endOfWeekStr && date <= endOfMonthStr;
  });

  const handleReschedule = () => {
    if (!rescheduleTask || !newDate || !newTime) return;
    setTasks(prev => prev.map(t => 
      t.id === rescheduleTask.id 
        ? { ...t, scheduledAt: `${newDate}T${newTime}` } 
        : t
    ));
    setRescheduleTask(null);
  };

  const handleDoNow = (task: Task) => {
    const todayTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    setTasks(prev => prev.map(t => 
      t.id === task.id 
        ? { ...t, scheduledAt: `${todayStr}T${todayTime}`, completed: false } 
        : t
    ));
  };

  // Using React.FC to correctly handle the 'key' prop when mapped in lists
  const TaskItem: React.FC<{ task: Task }> = ({ task }) => {
    const cat = categories.find(c => c.id === task.categoryId);
    const datePart = task.scheduledAt?.split('T')[0];
    const timePart = task.scheduledAt?.split('T')[1]?.substring(0, 5);
    
    return (
      <div className="bg-white p-4 rounded-3xl border border-[#EFE9E1] shadow-sm flex items-center gap-4 active:scale-95 transition-all">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cat?.color || '#F5F1ED' }}>
          <span className="material-symbols-rounded !text-lg">{cat?.icon || 'event'}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-[#4A443F] text-sm truncate">{task.name}</h4>
          <p className="text-[10px] text-[#968E86] font-bold uppercase">{timePart} • {cat?.name}</p>
        </div>
        <button 
          onClick={() => {
            setRescheduleTask(task);
            setNewDate(datePart || todayStr);
            setNewTime(timePart || '09:00');
          }}
          className="w-8 h-8 rounded-full bg-[#F5F1ED] flex items-center justify-center text-[#968E86]"
        >
          <span className="material-symbols-rounded !text-sm">edit_calendar</span>
        </button>
      </div>
    );
  };

  // Using React.FC and fixing syntax error at the end of the return statement
  const Section: React.FC<{ title: string; color: string; tasksList: Task[] }> = ({ title, color, tasksList }) => {
    if (tasksList.length === 0) return null;
    return (
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4 px-1">
          <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: color }}></div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#4A443F]">{title}</h2>
          <span className="ml-auto text-[10px] font-bold text-[#968E86] px-2 py-0.5 bg-white rounded-full border border-[#EFE9E1]">
            {tasksList.length}
          </span>
        </div>
        <div className="space-y-3">
          {tasksList.map(t => <TaskItem key={t.id} task={t} />)}
        </div>
      </section>
    );
  };

  return (
    <div className="p-7 pb-32">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-[#4A443F]">Planner</h1>
        <p className="text-sm text-[#968E86] mt-1">Organiza tus próximas misiones</p>
      </header>

      {overdueTasks.length > 0 && (
        <section className="mb-10 bg-[#F7E7E2]/40 p-5 rounded-[2.5rem] border border-[#F7E7E2]">
          <div className="flex items-center gap-2 mb-4">
             <span className="material-symbols-rounded text-[#C98A7D] !text-lg">error</span>
             <h2 className="text-sm font-bold uppercase tracking-widest text-[#C98A7D]">Vencidas</h2>
          </div>
          <div className="space-y-3">
            {overdueTasks.map(t => (
              <div key={t.id} className="bg-white p-4 rounded-3xl border border-[#EFE9E1] shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#4A443F] text-sm truncate">{t.name}</h3>
                    <p className="text-[10px] text-[#C98A7D] font-bold uppercase">Era para: {t.scheduledAt?.split('T')[0]}</p>
                  </div>
                  <span className="material-symbols-rounded text-[#C98A7D] !text-xl">warning</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDoNow(t)} className="flex-1 py-2 bg-[#C98A7D] text-white text-[10px] font-bold rounded-xl active:scale-95 transition-all">Hoy</button>
                  <button onClick={() => { setRescheduleTask(t); setNewDate(todayStr); setNewTime('09:00'); }} className="flex-1 py-2 border border-[#C98A7D]/30 text-[#C98A7D] text-[10px] font-bold rounded-xl active:scale-95 transition-all">Posponer</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Section title="Mañana" color="#8BA88E" tasksList={tomorrowTasks} />
      <Section title="Esta Semana" color="#A8BC9E" tasksList={thisWeekTasks} />
      <Section title="Este Mes" color="#D7C9B8" tasksList={thisMonthTasks} />

      {tomorrowTasks.length === 0 && thisWeekTasks.length === 0 && thisMonthTasks.length === 0 && overdueTasks.length === 0 && (
        <div className="py-20 text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-[#A8BC9E] border border-[#EFE9E1]">
            <span className="material-symbols-rounded !text-3xl">calendar_today</span>
          </div>
          <p className="text-sm font-bold text-[#4A443F]">Nada agendado para después</p>
          <p className="text-xs text-[#968E86] mt-2 px-10 leading-relaxed">Las misiones que crees con fecha futura aparecerán aquí organizadas.</p>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTask && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl animate-fade-in">
            <h2 className="text-2xl font-bold text-[#4A443F] mb-6">Reagendar</h2>
            <p className="text-sm text-[#968E86] mb-6 font-medium truncate">{rescheduleTask.name}</p>
            <div className="space-y-6 mb-10">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest">Nueva Fecha</label>
                <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="bg-[#F5F1ED] p-4 rounded-2xl font-bold outline-none" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest">Nueva Hora</label>
                <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} className="bg-[#F5F1ED] p-4 rounded-2xl font-bold outline-none" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={handleReschedule} className="w-full py-5 bg-[#A8BC9E] text-white rounded-2xl font-bold shadow-xl active:scale-95 transition-all">Guardar</button>
              <button onClick={() => setRescheduleTask(null)} className="w-full py-4 text-[#968E86] font-bold text-sm">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
