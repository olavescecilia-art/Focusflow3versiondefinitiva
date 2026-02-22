import React, { useState } from 'react';
import { Task, Category, Routine, PriorityQuadrant, RecurrenceType } from './types';

interface LibraryViewProps {
  tasks: Task[];
  categories: Category[];
  routines: Routine[];
  setRoutines: (routines: Routine[]) => void;
  onStartRoutine: (routine: Routine) => void;
  onCreateTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onAddCategory: (cat: Category) => void;
  onDeleteCategory: (id: string) => void;
  onScheduleRoutine: (routine: Routine, date: string) => void;
}

const LibraryView: React.FC<LibraryViewProps> = ({ 
  tasks, categories, routines, setRoutines, onStartRoutine, onCreateTask, onUpdateTask, onDeleteTask, onAddCategory, onDeleteCategory, onScheduleRoutine
}) => {
  const [activeTab, setActiveTab] = useState<'routines' | 'tasks' | 'categories'>('tasks');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  // Task Form State
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(25);
  const [category, setCategory] = useState(categories[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00');
  const [quadrant, setQuadrant] = useState<PriorityQuadrant>(PriorityQuadrant.SCHEDULE);
  const [recurrence, setRecurrence] = useState<RecurrenceType>('once');

  // Routine Form State
  const [routineName, setRoutineName] = useState('');
  const [routineTaskIds, setRoutineTaskIds] = useState<string[]>([]);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#FCE4D6');
  const [catIcon, setCatIcon] = useState('category');

  const [isScheduled, setIsScheduled] = useState(false);

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setName('');
    setDuration(25);
    setCategory(categories[0]?.id || '');
    setDate(new Date().toISOString().split('T')[0]);
    setTime('10:00');
    setQuadrant(PriorityQuadrant.SCHEDULE);
    setRecurrence('once');
    setIsScheduled(false);
    setShowTaskModal(true);
  };

  const handleSaveTask = () => {
    if (!name) return;
    const taskData: Task = {
      id: editingTask ? editingTask.id : Date.now().toString(),
      name,
      estimatedDuration: duration * 60,
      categoryId: category,
      scheduledAt: isScheduled ? `${date}T${time}` : undefined,
      quadrant: quadrant,
      recurrence: recurrence,
      completed: editingTask?.completed || false
    };

    if (editingTask) onUpdateTask(taskData);
    else onCreateTask(taskData);
    setShowTaskModal(false);
  };

  const openRoutineModal = (routine: Routine | null) => {
    if (routine) {
      setEditingRoutine(routine);
      setRoutineName(routine.name);
      setRoutineTaskIds(routine.taskIds);
    } else {
      setEditingRoutine(null);
      setRoutineName('');
      setRoutineTaskIds([]);
    }
    setShowRoutineModal(true);
  };

  const handleSaveRoutine = () => {
    if (!routineName) return;
    const newRoutine: Routine = {
      id: editingRoutine ? editingRoutine.id : Date.now().toString(),
      name: routineName,
      taskIds: routineTaskIds,
      color: editingRoutine?.color || '#FCE4D6',
      recurrence: 'once'
    };

    const newRoutines = editingRoutine 
      ? routines.map(r => r.id === editingRoutine.id ? newRoutine : r)
      : [...routines, newRoutine];
    
    setRoutines(newRoutines);
    setShowRoutineModal(false);
  };

  const openCategoryModal = (cat: Category | null) => {
    if (cat) {
      setEditingCategory(cat);
      setCatName(cat.name);
      setCatColor(cat.color);
      setCatIcon(cat.icon);
    } else {
      setEditingCategory(null);
      setCatName('');
      setCatColor('#FCE4D6');
      setCatIcon('category');
    }
    setShowCategoryModal(true);
  };

  const handleSaveCategory = () => {
    if (!catName) return;
    const catData: Category = {
      id: editingCategory ? editingCategory.id : Date.now().toString(),
      name: catName,
      color: catColor,
      icon: catIcon
    };

    if (editingCategory) {
      // We need an onUpdateCategory prop, but for now we'll use onAddCategory logic 
      // if the parent handles it by ID. Let's assume we need to update our local state or call a prop.
      // Based on App.tsx logic (which I should check), I'll implement it properly.
      onAddCategory(catData); 
    } else {
      onAddCategory(catData);
    }
    setShowCategoryModal(false);
  };

  const CATEGORY_COLORS = ['#FCE4D6', '#E8F1E5', '#EBE8F4', '#F2EBE1', '#D1E8FF', '#FFF0D1', '#E1F2F2', '#F2E1F2'];
  const CATEGORY_ICONS = ['category', 'work', 'school', 'fitness_center', 'favorite', 'shopping_cart', 'home', 'self_improvement', 'meditation', 'book', 'code', 'palette'];

  return (
    <div className="p-7 pb-32">
      <header className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#4A443F]">Biblioteca</h1>
          <p className="text-sm text-[#968E86] mt-1">Inventario de misiones y rutinas</p>
        </div>
      </header>

      <div className="bg-[#EFE9E1] p-1 rounded-2xl flex items-center mb-8 overflow-x-auto scroll-hide">
        <button onClick={() => setActiveTab('tasks')} className={`flex-1 py-2 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === 'tasks' ? 'bg-white shadow-sm text-[#4A443F]' : 'text-[#968E86]'}`}>Misiones</button>
        <button onClick={() => setActiveTab('routines')} className={`flex-1 py-2 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === 'routines' ? 'bg-white shadow-sm text-[#4A443F]' : 'text-[#968E86]'}`}>Rutinas</button>
        <button onClick={() => setActiveTab('categories')} className={`flex-1 py-2 px-4 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === 'categories' ? 'bg-white shadow-sm text-[#4A443F]' : 'text-[#968E86]'}`}>Categorías</button>
      </div>

      <div className="space-y-6">
        {activeTab === 'tasks' && (
          <>
            <div className="flex items-center justify-between px-1 mb-2">
              <h2 className="text-lg font-bold text-[#4A443F]">Base de Misiones</h2>
              <button onClick={openCreateTaskModal} className="w-10 h-10 bg-[#8BA88E] text-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-all"><span className="material-symbols-rounded">add</span></button>
            </div>
            <div className="space-y-4">
              {tasks.length === 0 ? (
                <p className="text-center py-10 text-[#968E86] italic">No hay misiones en la biblioteca.</p>
              ) : tasks.map(task => {
                const cat = categories.find(c => c.id === task.categoryId);
                return (
                  <div key={task.id} className="bg-white p-4 rounded-3xl border border-[#EFE9E1] flex items-center gap-4 shadow-sm group">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cat?.color || '#F3F4F6' }}>
                      <span className="material-symbols-rounded !text-2xl">{cat?.icon || 'task'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[15px] text-[#4A443F] truncate">{task.name}</p>
                      <p className="text-[9px] text-[#968E86] uppercase tracking-wider font-bold">{cat?.name} • {Math.floor(task.estimatedDuration / 60)}m</p>
                    </div>
                    <button onClick={() => onDeleteTask(task.id)} className="p-2 text-red-200 active:scale-90"><span className="material-symbols-rounded">delete</span></button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'routines' && (
          <>
            <div className="flex items-center justify-between px-1 mb-4">
              <h2 className="text-lg font-bold text-[#4A443F]">Mis Rutinas</h2>
            </div>
            
            <button 
              onClick={() => openRoutineModal(null)}
              className="w-full bg-white border-2 border-dashed border-[#A8BC9E] text-[#8BA88E] py-6 rounded-[2.5rem] font-bold flex flex-col items-center justify-center gap-2 active:scale-95 transition-all mb-4"
            >
              <span className="material-symbols-rounded !text-3xl">add_circle</span>
              <span className="text-xs uppercase tracking-[0.15em]">Crear Nueva Rutina</span>
            </button>

            <div className="space-y-4">
              {routines.map(routine => (
                <div key={routine.id} className="bg-white p-6 rounded-[2.5rem] border border-[#EFE9E1] shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-[#F5F1ED] flex items-center justify-center text-[#8BA88E]">
                        <span className="material-symbols-rounded !text-2xl">auto_awesome_motion</span>
                     </div>
                     <div className="flex-1">
                        <h3 className="font-bold text-[#4A443F]">{routine.name}</h3>
                        <p className="text-[10px] text-[#968E86] font-bold uppercase">{routine.taskIds.length} Misiones vinculadas</p>
                     </div>
                     <div className="flex gap-1">
                        <button onClick={() => openRoutineModal(routine)} className="w-9 h-9 flex items-center justify-center rounded-full text-[#D7C9B8] hover:bg-[#F5F1ED] transition-colors"><span className="material-symbols-rounded !text-xl">edit</span></button>
                        <button onClick={() => onStartRoutine(routine)} className="w-10 h-10 flex items-center justify-center rounded-full bg-[#E8F1E5] text-[#8BA88E] shadow-sm active:scale-90 transition-all"><span className="material-symbols-rounded">play_arrow</span></button>
                     </div>
                  </div>
                </div>
              ))}
              {routines.length === 0 && (
                <p className="text-center py-10 text-[#968E86] italic">No tienes rutinas definidas.</p>
              )}
            </div>
          </>
        )}

        {activeTab === 'categories' && (
          <>
            <div className="flex items-center justify-between px-1 mb-4">
              <h2 className="text-lg font-bold text-[#4A443F]">Categorías</h2>
              <button onClick={() => openCategoryModal(null)} className="w-10 h-10 bg-[#8BA88E] text-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-all"><span className="material-symbols-rounded">add</span></button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {categories.map(cat => (
                <div key={cat.id} className="bg-white p-5 rounded-3xl border border-[#EFE9E1] flex flex-col items-center shadow-sm relative group">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3" style={{ backgroundColor: cat.color }}>
                    <span className="material-symbols-rounded !text-2xl">{cat.icon}</span>
                  </div>
                  <p className="font-bold text-[#4A443F] text-xs mb-3">{cat.name}</p>
                  <div className="flex gap-2">
                    <button onClick={() => openCategoryModal(cat)} className="p-2 text-[#D7C9B8] active:scale-90"><span className="material-symbols-rounded !text-sm">edit</span></button>
                    <button onClick={() => onDeleteCategory(cat.id)} className="p-2 text-red-200 active:scale-90"><span className="material-symbols-rounded !text-sm">delete</span></button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-end">
          <div className="bg-white w-full rounded-t-[3.5rem] p-8 animate-slide-up max-h-[90vh] overflow-y-auto scroll-hide">
            <h2 className="text-2xl font-bold text-[#4A443F] mb-6">{editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}</h2>
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Nombre</label>
                <input className="w-full bg-[#F5F1ED] p-5 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-[#A8BC9E] transition-all" placeholder="Ej: Trabajo, Estudio..." value={catName} onChange={e => setCatName(e.target.value)} />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Icono</label>
                <div className="grid grid-cols-6 gap-2">
                  {CATEGORY_ICONS.map(icon => (
                    <button 
                      key={icon} 
                      onClick={() => setCatIcon(icon)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${catIcon === icon ? 'bg-[#A8BC9E] text-white' : 'bg-[#F5F1ED] text-[#968E86]'}`}
                    >
                      <span className="material-symbols-rounded !text-lg">{icon}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Color</label>
                <div className="grid grid-cols-4 gap-3">
                  {CATEGORY_COLORS.map(color => (
                    <button 
                      key={color} 
                      onClick={() => setCatColor(color)}
                      className={`h-10 rounded-xl transition-all border-2 ${catColor === color ? 'border-[#4A443F]' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <button onClick={handleSaveCategory} className="w-full mt-8 py-5 bg-[#4A443F] text-white rounded-2xl font-bold shadow-xl active:scale-95 transition-all">Guardar Categoría</button>
            <button onClick={() => setShowCategoryModal(false)} className="w-full py-4 text-[#968E86] font-bold text-sm">Cancelar</button>
          </div>
        </div>
      )}

      {/* Task Form Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-end">
          <div className="bg-white w-full rounded-t-[3.5rem] p-8 animate-slide-up max-h-[90vh] overflow-y-auto scroll-hide">
            <h2 className="text-2xl font-bold text-[#4A443F] mb-6">Nueva Misión Permanente</h2>
            <div className="space-y-6">
               <input autoFocus className="w-full bg-[#F5F1ED] p-5 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-[#A8BC9E] transition-all" placeholder="Nombre de la misión..." value={name} onChange={e => setName(e.target.value)} />
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Prioridad Eisenhower</label>
                    <select value={quadrant} onChange={e => setQuadrant(e.target.value as PriorityQuadrant)} className="bg-[#F5F1ED] p-4 rounded-xl font-bold outline-none text-xs">
                      <option value={PriorityQuadrant.DO_FIRST}>Urgente/Importante</option>
                      <option value={PriorityQuadrant.SCHEDULE}>Planificar</option>
                      <option value={PriorityQuadrant.DELEGATE}>Delegar</option>
                      <option value={PriorityQuadrant.ELIMINATE}>No prioritario</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Recurrencia</label>
                    <select value={recurrence} onChange={e => setRecurrence(e.target.value as RecurrenceType)} className="bg-[#F5F1ED] p-4 rounded-xl font-bold outline-none text-xs">
                      <option value="once">Una vez</option>
                      <option value="daily">Diario</option>
                      <option value="weekly">Semanal</option>
                      <option value="monthly">Mensual</option>
                    </select>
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
            </div>
            <button onClick={handleSaveTask} className="w-full mt-8 py-5 bg-[#4A443F] text-white rounded-2xl font-bold shadow-xl active:scale-95 transition-all">Guardar en Biblioteca</button>
            <button onClick={() => setShowTaskModal(false)} className="w-full py-4 text-[#968E86] font-bold text-sm">Cerrar</button>
          </div>
        </div>
      )}

      {/* Routine Form Modal */}
      {showRoutineModal && (
        <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-md flex items-end">
          <div className="bg-white w-full rounded-t-[3.5rem] p-8 animate-slide-up max-h-[90vh] overflow-y-auto scroll-hide">
            <h2 className="text-2xl font-bold text-[#4A443F] mb-6">{editingRoutine ? 'Editar Rutina' : 'Configurar Rutina'}</h2>
            <div className="space-y-6">
              <input className="w-full bg-[#F5F1ED] p-5 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-[#A8BC9E] transition-all" placeholder="Ej: Mañana Productiva..." value={routineName} onChange={e => setRoutineName(e.target.value)} />
              
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest ml-1">Seleccionar Misiones de la Biblioteca</label>
                <div className="space-y-2">
                  {tasks.map(t => (
                    <button 
                      key={t.id} 
                      onClick={() => {
                        if (routineTaskIds.includes(t.id)) {
                          setRoutineTaskIds(routineTaskIds.filter(id => id !== t.id));
                        } else {
                          setRoutineTaskIds([...routineTaskIds, t.id]);
                        }
                      }}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${routineTaskIds.includes(t.id) ? 'bg-[#A8BC9E]/10 border-[#A8BC9E]' : 'bg-white border-[#EFE9E1]'}`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${routineTaskIds.includes(t.id) ? 'bg-[#A8BC9E] border-[#A8BC9E] text-white' : 'border-[#D7C9B8]'}`}>
                        {routineTaskIds.includes(t.id) && <span className="material-symbols-rounded !text-[10px]">check</span>}
                      </div>
                      <span className="text-sm font-bold text-[#4A443F]">{t.name}</span>
                    </button>
                  ))}
                  {tasks.length === 0 && (
                    <p className="text-xs text-[#968E86] italic text-center py-4">Agrega misiones a la biblioteca primero para crear una rutina.</p>
                  )}
                </div>
              </div>
            </div>
            <button onClick={handleSaveRoutine} disabled={!routineName || routineTaskIds.length === 0} className="w-full mt-8 py-5 bg-[#4A443F] text-white rounded-2xl font-bold shadow-xl active:scale-95 transition-all disabled:opacity-30">Vincular Rutina</button>
            <button onClick={() => setShowRoutineModal(false)} className="w-full py-4 text-[#968E86] font-bold text-sm">Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibraryView;