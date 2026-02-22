
import React from 'react';
import { Task, PriorityQuadrant } from './types';

interface MatrixViewProps {
  tasks: Task[];
  onStartTask: (task: Task) => void;
  priorityTasks: any[]; 
  setPriorityTasks: any;
}

const MatrixView: React.FC<MatrixViewProps> = ({ tasks, onStartTask }) => {
  const quadrants = [
    { type: PriorityQuadrant.DO_FIRST, label: 'Hacer Ahora', color: '#F4E3E3', accent: '#C98A7D', dot: '#FCA5A5', desc: 'Urgente e Importante' },
    { type: PriorityQuadrant.SCHEDULE, label: 'Planificar', color: '#E8F0E8', accent: '#8BA88E', dot: '#A7F3D0', desc: 'Importante' },
    { type: PriorityQuadrant.DELEGATE, label: 'Delegar', color: '#EBE8F4', accent: '#978FCF', dot: '#C4B5FD', desc: 'Delegar' },
    { type: PriorityQuadrant.ELIMINATE, label: 'Eliminar', color: '#F2EBE1', accent: '#D4A381', dot: '#FDE68A', desc: 'No necesario' },
  ];

  return (
    <div className="p-7 pb-32">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-[#4A443F]">Matriz</h1>
        <p className="text-[10px] text-[#968E86] font-bold uppercase tracking-[0.2em] mt-0.5">Estrategia de Prioridades</p>
      </header>

      <div className="grid grid-cols-2 grid-rows-2 gap-3 h-[550px]">
        {quadrants.map(q => {
          const qTasks = tasks.filter(t => t.quadrant === q.type && !t.completed);
          return (
            <div 
              key={q.type} 
              className="rounded-[2.5rem] p-4 flex flex-col border border-white shadow-sm transition-all hover:shadow-md"
              style={{ backgroundColor: `${q.color}CC` }}
            >
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: q.dot }}></span>
                  <h2 className="text-[11px] font-bold uppercase tracking-widest" style={{ color: q.accent }}>{q.label}</h2>
                </div>
                <p className="text-[8px] font-bold text-[#968E86] mt-0.5 opacity-60">{q.desc}</p>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-1 space-y-2 scroll-hide overscroll-contain">
                {qTasks.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                    <span className="material-symbols-rounded text-2xl">sticky_note_2</span>
                  </div>
                ) : (
                  qTasks.map(t => (
                    <div key={t.id} className="bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-sm border border-white/40 active:scale-[0.98] transition-all text-left">
                      <p className="text-[11px] font-bold leading-tight mb-2 text-[#4A443F] line-clamp-2">{t.name}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-[#968E86] font-bold opacity-60">
                          {Math.floor(t.estimatedDuration / 60)} min
                        </span>
                        <button 
                          onClick={() => onStartTask(t)}
                          className="w-6 h-6 rounded-full bg-[#A8BC9E] text-white flex items-center justify-center shadow-sm active:scale-90"
                        >
                           <span className="material-symbols-rounded !text-xs">play_arrow</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <div className="px-6 py-3 rounded-full bg-white border border-[#EFE9E1] shadow-sm text-[10px] text-[#968E86] font-bold tracking-wide flex items-center gap-2">
          <span className="material-symbols-rounded text-sm">info</span>
          Define prioridades al crear misiones
        </div>
      </div>
    </div>
  );
};

export default MatrixView;
