
import React from 'react';
import { HistoryEntry, Category, Task } from './types';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';

interface StatsViewProps {
  history: HistoryEntry[];
  categories: Category[];
  tasks: Task[];
  onDeleteHistoryEntry: (id: string) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  lastSaved: string;
}

const StatsView: React.FC<StatsViewProps> = ({ history, categories, tasks, onDeleteHistoryEntry, onExportData, onImportData, lastSaved }) => {
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('es-ES', { weekday: 'narrow' });
      
      const dayHistory = history.filter(h => h.date.startsWith(dayStr));
      const dayTotalTime = dayHistory.reduce((acc, curr) => acc + curr.totalActual, 0);
      const dayTotalTasks = dayHistory.reduce((acc, curr) => acc + curr.tasks.filter(t => t.status === 'completed').length, 0);
        
      days.push({
        name: dayName,
        time: Math.round((dayTotalTime / 3600) * 10) / 10,
        tasks: dayTotalTasks,
        fullDate: dayStr
      });
    }
    return days;
  }

  const chartData = getLast7Days();
  const totalActualFocus = history.reduce((acc, h) => acc + h.totalActual, 0);
  const totalTasksCompleted = history.reduce((acc, h) => acc + h.tasks.filter(t => t.status === 'completed').length, 0);
  
  const totalEstimatedFocus = history.reduce((acc, h) => acc + h.totalEstimated, 0);
  const efficiency = totalEstimatedFocus > 0 ? Math.round((totalActualFocus / totalEstimatedFocus) * 100) : 0;
  const formatSecToMin = (sec: number) => Math.round(sec / 60);

  // Stats por periodo
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const yearStart = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];

  const tasksToday = history.filter(h => h.date.startsWith(todayStr)).reduce((acc, h) => acc + h.tasks.filter(t => t.status === 'completed').length, 0);
  const tasksThisWeek = history.filter(h => h.date >= weekAgo).reduce((acc, h) => acc + h.tasks.filter(t => t.status === 'completed').length, 0);
  const tasksThisYear = history.filter(h => h.date >= yearStart).reduce((acc, h) => acc + h.tasks.filter(t => t.status === 'completed').length, 0);

  return (
    <div className="p-7 space-y-8 pb-32 animate-fade-in">
      <header>
        <p className="text-[10px] font-bold text-[#968E86] uppercase tracking-[0.2em]">Rendimiento Real</p>
        <h1 className="text-3xl font-bold text-[#4A443F]">Estadísticas</h1>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-[#EFE9E1] shadow-sm">
          <span className="text-[10px] text-[#968E86] font-bold uppercase">Enfoque Total</span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-bold text-[#4A443F]">{(totalActualFocus / 3600).toFixed(1)}</span>
            <span className="text-xs text-[#968E86]">hrs</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-[#EFE9E1] shadow-sm">
          <span className="text-[10px] text-[#968E86] font-bold uppercase">Misiones Cumplidas</span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-bold text-[#4A443F]">{totalTasksCompleted}</span>
            <span className="text-xs text-[#968E86]">total</span>
          </div>
        </div>
      </div>

      <section className="bg-white p-6 rounded-[2.5rem] border border-[#EFE9E1] shadow-sm">
        <p className="text-[10px] font-bold text-[#968E86] uppercase mb-4">Productividad por Periodo</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-3 bg-[#F5F1ED] rounded-2xl">
            <p className="text-[8px] font-bold text-[#968E86] uppercase">Hoy</p>
            <p className="text-lg font-bold text-[#4A443F]">{tasksToday}</p>
          </div>
          <div className="text-center p-3 bg-[#E8F1E5] rounded-2xl">
            <p className="text-[8px] font-bold text-[#8BA88E] uppercase">Semana</p>
            <p className="text-lg font-bold text-[#8BA88E]">{tasksThisWeek}</p>
          </div>
          <div className="text-center p-3 bg-[#4A443F] rounded-2xl">
            <p className="text-[8px] font-bold text-white/50 uppercase">Año</p>
            <p className="text-lg font-bold text-white">{tasksThisYear}</p>
          </div>
        </div>
      </section>

      <section className="bg-white p-6 rounded-[2.5rem] border border-[#EFE9E1] shadow-sm h-64">
        <p className="text-[10px] font-bold text-[#968E86] uppercase mb-4">Misiones Cumplidas (Semana)</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#968E86', fontWeight: 'bold' }} />
            <Tooltip cursor={{ fill: '#F5F1ED' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontSize: '10px' }} />
            <Bar dataKey="tasks" radius={[8, 8, 4, 4]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#A8BC9E' : '#D7C9B8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="bg-white p-6 rounded-[2.5rem] border border-[#EFE9E1] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-rounded text-[#8BA88E] !text-lg">cloud_sync</span>
            <p className="text-[10px] font-bold text-[#968E86] uppercase">Copia de Seguridad</p>
          </div>
          <span className="text-[8px] font-bold text-[#A8BC9E] uppercase bg-[#E8F1E5] px-2 py-0.5 rounded-full">Auto-guardado: {lastSaved}</span>
        </div>
        <p className="text-[11px] text-[#968E86] mb-4">Tus datos se guardan en este navegador. Si cambias de dispositivo o borras el historial, usa estas opciones para no perder tu progreso.</p>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={onExportData}
            className="flex items-center justify-center gap-2 py-3 bg-[#F5F1ED] text-[#4A443F] rounded-2xl text-[10px] font-bold uppercase tracking-widest active:scale-95 transition-all"
          >
            <span className="material-symbols-rounded !text-sm">download</span>
            Exportar
          </button>
          <label className="flex items-center justify-center gap-2 py-3 bg-[#E8F1E5] text-[#8BA88E] rounded-2xl text-[10px] font-bold uppercase tracking-widest active:scale-95 transition-all cursor-pointer">
            <span className="material-symbols-rounded !text-sm">upload</span>
            Importar
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportData(file);
              }} 
            />
          </label>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#968E86]/50">Historial de Sesiones</h2>
          <span className="text-[10px] font-bold text-[#A8BC9E]">{history.length} Sesiones</span>
        </div>
        
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="text-center py-20 bg-white/40 rounded-[2.5rem] border border-dashed border-[#D7C9B8]">
               <span className="material-symbols-rounded text-[#D7C9B8] !text-4xl mb-2">history</span>
               <p className="text-sm italic text-[#968E86]">Nada que mostrar todavía.</p>
            </div>
          ) : (
            history.slice(0, 10).map(entry => (
              <div key={entry.id} className="bg-white p-5 rounded-[2.5rem] border border-[#EFE9E1] shadow-sm relative group">
                <button 
                  onClick={() => onDeleteHistoryEntry(entry.id)} 
                  className="absolute top-4 right-4 text-red-300 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                >
                  <span className="material-symbols-rounded !text-lg">delete</span>
                </button>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#E8F1E9] flex items-center justify-center text-[#8BA88E]">
                    <span className="material-symbols-rounded">auto_awesome</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-[#4A443F] text-[14px]">Bloque Finalizado</h4>
                    <p className="text-[9px] text-[#968E86] font-bold uppercase">{new Date(entry.date).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-[#F5F1ED] p-4 rounded-3xl">
                  <div className="text-center flex-1">
                    <p className="text-[8px] text-[#968E86] font-bold uppercase">Estimado</p>
                    <p className="text-sm font-bold text-[#4A443F]">{formatSecToMin(entry.totalEstimated)} min</p>
                  </div>
                  <div className="w-px h-6 bg-white mx-2"></div>
                  <div className="text-center flex-1">
                    <p className="text-[8px] text-[#A8BC9E] font-bold uppercase">Real</p>
                    <p className="text-sm font-bold text-[#8BA88E]">{formatSecToMin(entry.totalActual)} min</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default StatsView;
