
import React, { useState, useEffect } from 'react';
import { SessionTask, Category, Task } from './types';

interface PlayerViewProps {
  session: SessionTask[];
  setSession: React.Dispatch<React.SetStateAction<SessionTask[] | null>>;
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  currentTaskElapsed: number;
  setCurrentTaskElapsed: React.Dispatch<React.SetStateAction<number>>;
  totalSessionElapsed: number;
  isPaused: boolean;
  setIsPaused: React.Dispatch<React.SetStateAction<boolean>>;
  onClose: () => void;
  onNext: () => void;
  onSkip: () => void;
  onFinish: () => void;
  categories: Category[];
  sessionName?: string;
  availableTasks?: Task[];
}

const SOUNDS = [
  { id: 'lofi', name: 'Lo-fi', icon: 'headset', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'rain', name: 'Lluvia', icon: 'umbrella', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
  { id: 'guitar', name: 'Guitarra', icon: 'music_note', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3' },
  { id: 'nature', name: 'Naturaleza', icon: 'forest', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3' },
];

const PlayerView: React.FC<PlayerViewProps> = ({ 
  session, sessionName, currentIndex, timeLeft, setTimeLeft,
  totalSessionElapsed, isPaused, setIsPaused, 
  onClose, onNext, onSkip, onFinish, categories
}) => {
  const [queueExpanded, setQueueExpanded] = useState(false);
  const [focusSound, setFocusSound] = useState(false);
  const [selectedSound, setSelectedSound] = useState(SOUNDS[0]);
  const currentTask = session[currentIndex];

  // Media Session API - Spotify-like notification
  useEffect(() => {
    if ('mediaSession' in navigator && currentTask) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTask.name,
        artist: 'Focus Flow',
        album: categories.find(c => c.id === currentTask.categoryId)?.name || 'Misión',
        artwork: [
          { src: 'https://picsum.photos/seed/focus/512/512', sizes: '512x512', type: 'image/png' }
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => setIsPaused(false));
      navigator.mediaSession.setActionHandler('pause', () => setIsPaused(true));
      navigator.mediaSession.setActionHandler('nexttrack', onNext);
      navigator.mediaSession.setActionHandler('previoustrack', onSkip);
    }
  }, [currentTask, setIsPaused, onNext, onSkip, categories]);

  // Handle silent audio to keep MediaSession alive
  useEffect(() => {
    const audio = document.getElementById('silent-audio') as HTMLAudioElement;
    if (audio) {
      audio.volume = focusSound ? 0.3 : 0.01; // Very low volume if sound is off to keep session alive
      if (!isPaused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    }
  }, [isPaused, focusSound, selectedSound]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!currentTask) return null;

  const progress = ((currentTask.estimatedDuration - timeLeft) / currentTask.estimatedDuration) * 100;
  const cat = categories.find(c => c.id === currentTask.categoryId);

  const remainingTotalTime = timeLeft + session.slice(currentIndex + 1)
    .filter(t => t.status === 'pending')
    .reduce((acc, t) => acc + t.estimatedDuration, 0);

  const totalEstimatedSession = session.reduce((acc, t) => acc + t.estimatedDuration, 0);

  return (
    <div className="fixed inset-0 z-[200] bg-[#F5F1ED] flex flex-col font-timer overflow-hidden animate-fade-in">
      {/* Silent audio to keep MediaSession active */}
      <audio id="silent-audio" loop key={selectedSound.id}>
        <source src={selectedSound.url} type="audio/mpeg" />
      </audio>
      
      <header className="px-6 py-5 flex flex-col gap-2 z-[210] bg-white/80 backdrop-blur-xl border-b border-[#EFE9E1]">
        <div className="flex items-center justify-between">
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-sm active:scale-90"><span className="material-symbols-rounded">expand_more</span></button>
          <div className="text-center">
             <p className="text-[10px] font-bold text-[#968E86] uppercase tracking-[0.2em] truncate max-w-[150px]">{sessionName || 'Sesión Activa'}</p>
             <div className="flex items-center gap-1.5 justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A8BC9E] animate-pulse"></span>
                <span className="text-sm font-bold text-[#4A443F] tabular-nums">
                  {formatTime(totalSessionElapsed)} / {formatTime(totalEstimatedSession)}
                </span>
             </div>
          </div>
          <button onClick={onFinish} className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-sm text-red-400"><span className="material-symbols-rounded">stop</span></button>
        </div>
      </header>

      <main className={`flex-1 flex flex-col items-center justify-center px-6 transition-all duration-500 pb-32 ${queueExpanded ? 'opacity-10 scale-95 blur-sm' : 'opacity-100'}`}>
        <div className="text-center mb-4 max-w-xs">
          <span className="px-3 py-1 rounded-full bg-white text-[#8BA88E] text-[10px] font-bold uppercase tracking-widest border border-[#E8F1E5] mb-2 inline-block shadow-sm">
            {cat?.name || 'Misión'}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#4A443F] leading-tight px-4 truncate">{currentTask.name}</h2>
        </div>

        <div className="relative w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center mb-6 flex-shrink-0">
          <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle className="text-white/60" cx="50" cy="50" fill="transparent" r="46" stroke="currentColor" strokeWidth="2.5"></circle>
            <circle className="text-[#A8BC9E] transition-all duration-500" cx="50" cy="50" fill="transparent" r="46" stroke="currentColor" strokeDasharray="289" strokeDashoffset={289 - (289 * progress / 100)} strokeLinecap="round" strokeWidth="4"></circle>
          </svg>
          <div className="text-center z-10">
            <div className={`text-4xl sm:text-6xl font-light tabular-nums tracking-tighter ${timeLeft === 0 ? 'text-red-400' : 'text-[#4A443F]'}`}>
              {formatTime(timeLeft)}
            </div>
            <p className="text-[10px] font-bold text-[#968E86] uppercase mt-1 tracking-widest">Restante</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 w-full max-w-md">
          {/* Sound Selector */}
          <div className={`flex gap-2 overflow-x-auto pb-2 px-4 w-full scroll-hide transition-all duration-300 ${focusSound ? 'opacity-100 h-12' : 'opacity-0 h-0 overflow-hidden'}`}>
            {SOUNDS.map(s => (
              <button 
                key={s.id} 
                onClick={() => setSelectedSound(s)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border ${selectedSound.id === s.id ? 'bg-[#8BA88E] text-white border-[#8BA88E]' : 'bg-white text-[#968E86] border-[#EFE9E1]'}`}
              >
                <span className="material-symbols-rounded !text-sm">{s.icon}</span>
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-5 w-full">
            {/* Main Controls Row */}
            <div className="flex items-center justify-center gap-5 sm:gap-8">
              <button onClick={onSkip} className="w-14 h-14 sm:w-16 sm:h-16 flex flex-col items-center justify-center rounded-full bg-white shadow-xl text-amber-500 border border-amber-50 active:scale-90 transition-all">
                <span className="material-symbols-rounded !text-2xl">skip_next</span>
                <span className="text-[8px] font-bold uppercase mt-1">Saltar</span>
              </button>
              
              <button onClick={() => setIsPaused(!isPaused)} className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-full bg-[#A8BC9E] text-white shadow-2xl active:scale-95 transition-all border-4 border-white/30">
                <span className="material-symbols-rounded !text-5xl">{isPaused ? 'play_arrow' : 'pause'}</span>
              </button>
              
              <button onClick={onNext} className="w-14 h-14 sm:w-16 sm:h-16 flex flex-col items-center justify-center rounded-full bg-white shadow-xl text-[#A8BC9E] border border-[#E8F1E5] active:scale-90 transition-all">
                <span className="material-symbols-rounded !text-2xl">done</span>
                <span className="text-[8px] font-bold uppercase mt-1">Hecho</span>
              </button>
            </div>

            {/* Secondary Controls Row */}
            <div className="flex items-center justify-center gap-6">
              <button 
                onClick={() => setFocusSound(!focusSound)}
                className={`w-10 h-10 flex items-center justify-center rounded-full shadow-md transition-all border ${focusSound ? 'bg-[#8BA88E] text-white border-[#8BA88E]' : 'bg-white text-[#968E86] border-[#EFE9E1]'}`}
                title="Sonido de fondo"
              >
                <span className="material-symbols-rounded !text-lg">{focusSound ? 'volume_up' : 'volume_off'}</span>
              </button>

              <button 
                onClick={() => setTimeLeft(currentTask.estimatedDuration)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-md text-[#968E86] active:scale-90 transition-all border border-[#EFE9E1]"
                title="Reiniciar misión"
              >
                <span className="material-symbols-rounded !text-lg">replay</span>
              </button>

              <button 
                onClick={() => setTimeLeft(prev => prev + 300)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-md text-[#8BA88E] active:scale-90 transition-all border border-[#EFE9E1]"
                title="Añadir 5 min"
              >
                <span className="material-symbols-rounded !text-lg">more_time</span>
              </button>
            </div>
          </div>

          <div className="text-center bg-white/50 backdrop-blur-sm px-6 py-2 rounded-full border border-[#EFE9E1]">
              <p className="text-[9px] font-bold text-[#968E86] uppercase tracking-widest mb-0.5">Tiempo total restante de sesión</p>
              <p className="text-lg font-bold text-[#4A443F] tabular-nums">{formatTime(remainingTotalTime)}</p>
          </div>
        </div>
      </main>

      <footer className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-[3.5rem] border-t border-[#EFE9E1] flex flex-col transition-all duration-500 shadow-[0_-10px_40px_rgba(0,0,0,0.06)] z-[205] overflow-hidden ${queueExpanded ? 'h-[82vh]' : 'h-[14vh]'}`}>
        <div onClick={() => setQueueExpanded(!queueExpanded)} className="w-full h-10 flex items-start justify-center cursor-pointer flex-shrink-0">
          <div className="w-12 h-1 bg-[#D7C9B8]/30 rounded-full mt-4"></div>
        </div>

        <div className="px-8 pt-2 pb-4 flex justify-between items-center flex-shrink-0">
          <h3 className="text-sm font-bold text-[#4A443F]">Siguiente en la cola</h3>
          <span className="text-[10px] font-bold text-[#968E86] uppercase tracking-widest">{session.length - currentIndex - 1} más</span>
        </div>

        <div className="flex-1 overflow-y-auto px-6 space-y-3 pb-32 scroll-hide">
          {session.slice(currentIndex + 1).map((task, idx) => {
            const tCat = categories.find(c => c.id === task.categoryId);
            return (
              <div key={`${task.id}-${idx}`} className="bg-white p-4 rounded-3xl border border-[#EFE9E1] flex items-center gap-4 shadow-sm opacity-60">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#F5F1ED] text-[#D7C9B8]">
                  <span className="material-symbols-rounded !text-lg">{tCat?.icon || 'task'}</span>
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-bold text-[#4A443F] truncate">{task.name}</p>
                  <p className="text-[9px] font-bold text-[#968E86] uppercase">{formatTime(task.estimatedDuration)}</p>
                </div>
              </div>
            );
          })}
          {session.length - currentIndex - 1 === 0 && (
            <div className="py-10 text-center text-xs italic text-[#968E86]">No hay más misiones planificadas.</div>
          )}
        </div>
      </footer>
    </div>
  );
};

export default PlayerView;
