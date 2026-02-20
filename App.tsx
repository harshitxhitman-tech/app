
import React, { useState, useEffect, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import { getRaceCommentary } from './services/geminiService';

enum GameView {
  START,
  PLAYING,
  GAMEOVER
}

const App: React.FC = () => {
  const [view, setView] = useState<GameView>(GameView.START);
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [aiCommentary, setAiCommentary] = useState<string | null>(null);
  const [loadingCommentary, setLoadingCommentary] = useState(false);

  const startGame = () => {
    setScore(0);
    setDistance(0);
    setAiCommentary(null);
    setView(GameView.PLAYING);
    setIsPaused(false);
  };

  const handleGameOver = useCallback(async (finalScore: number, finalDistance: number) => {
    setScore(finalScore);
    setDistance(finalDistance);
    setView(GameView.GAMEOVER);
    
    setLoadingCommentary(true);
    const commentary = await getRaceCommentary(finalScore, finalDistance);
    setAiCommentary(commentary);
    setLoadingCommentary(false);
  }, []);

  // Dispatch events for GameCanvas to consume mobile touch
  const triggerTouch = (side: 'left' | 'right' | 'end') => {
    if (side === 'left') window.dispatchEvent(new Event('touchstart-left'));
    else if (side === 'right') window.dispatchEvent(new Event('touchstart-right'));
    else window.dispatchEvent(new Event('touchend-any'));
  };

  const togglePause = () => {
    setIsPaused(prev => !prev);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute -top-1/4 -left-1/4 w-full h-full bg-cyan-900 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-full h-full bg-rose-900 rounded-full blur-[120px]"></div>
      </div>

      <div className="z-10 w-full max-w-[420px] flex flex-col items-center gap-6">
        
        {view === GameView.START && (
          <div className="flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-6xl font-orbitron font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-rose-400 mb-2 tracking-tighter">
              NEON DRIFT
            </h1>
            <p className="text-cyan-300 opacity-80 mb-8 font-medium uppercase tracking-[0.2em] text-xs">The grid is waiting, Drifter.</p>
            
            <div className="space-y-4 w-full">
              <button 
                onClick={startGame}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-orbitron font-bold py-4 px-8 rounded-full transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
              >
                START ENGINE
              </button>
              
              <div className="text-xs text-cyan-500/50 uppercase tracking-widest pt-4 font-orbitron">
                Controls: A/D or Arrow Keys
              </div>
            </div>
          </div>
        )}

        {view === GameView.PLAYING && (
          <div className="relative flex flex-col items-center">
            <GameCanvas onGameOver={handleGameOver} isPaused={isPaused} />
            
            {/* Pause/Play Overlay */}
            {isPaused && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px] rounded-lg border-4 border-transparent">
                <h2 className="text-4xl font-orbitron font-bold text-cyan-400 mb-8 tracking-widest animate-pulse">
                  PAUSED
                </h2>
                <button 
                  onClick={togglePause}
                  className="bg-cyan-500 hover:bg-cyan-400 text-black p-6 rounded-full shadow-[0_0_30px_rgba(6,182,212,0.8)] transition-all transform hover:scale-110 active:scale-90 group"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-12 h-12">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </button>
              </div>
            )}

            {/* Mobile Controls (Overlayed on bottom half of screen area) */}
            {!isPaused && (
              <div className="fixed bottom-0 left-0 right-0 h-1/2 flex select-none md:hidden z-20">
                <div 
                  className="w-1/2 h-full active:bg-cyan-500/10 transition-colors cursor-pointer"
                  onMouseDown={() => triggerTouch('left')}
                  onMouseUp={() => triggerTouch('end')}
                  onTouchStart={() => triggerTouch('left')}
                  onTouchEnd={() => triggerTouch('end')}
                />
                <div 
                  className="w-1/2 h-full active:bg-cyan-500/10 transition-colors cursor-pointer"
                  onMouseDown={() => triggerTouch('right')}
                  onMouseUp={() => triggerTouch('end')}
                  onTouchStart={() => triggerTouch('right')}
                  onTouchEnd={() => triggerTouch('end')}
                />
              </div>
            )}

            <div className="mt-6 flex items-center gap-4">
               <button 
                onClick={togglePause}
                className="flex items-center gap-2 text-xs font-orbitron text-cyan-400 border border-cyan-400/30 px-6 py-2 rounded-full hover:bg-cyan-400/10 transition-all active:scale-95"
              >
                {isPaused ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M8 5v14l11-7z" /></svg>
                    RESUME
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                    PAUSE
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {view === GameView.GAMEOVER && (
          <div className="flex flex-col items-center text-center w-full animate-in zoom-in duration-300">
            <h2 className="text-4xl font-orbitron font-bold text-rose-500 mb-6 drop-shadow-[0_0_10px_rgba(244,63,94,0.5)] uppercase tracking-tighter">
              SYSTEM FAILURE
            </h2>
            
            <div className="bg-zinc-900/80 border border-white/10 p-6 rounded-2xl w-full mb-6 backdrop-blur-sm">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-xs text-zinc-500 uppercase tracking-widest font-orbitron">Score</div>
                  <div className="text-2xl font-orbitron text-white">{score}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-zinc-500 uppercase tracking-widest font-orbitron">Distance</div>
                  <div className="text-2xl font-orbitron text-white">{Math.floor(distance)}m</div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-4">
                <div className="text-xs text-rose-400 mb-2 uppercase font-orbitron flex items-center justify-center gap-2 tracking-widest">
                   <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                   Gemini Feed
                </div>
                <p className="text-sm italic text-zinc-300 min-h-[40px] px-2 leading-relaxed">
                  {loadingCommentary ? (
                    <span className="opacity-50 animate-pulse font-orbitron text-[10px]">Decoding black box...</span>
                  ) : (
                    aiCommentary
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-3 w-full">
              <button 
                onClick={startGame}
                className="w-full bg-white text-black font-orbitron font-bold py-4 px-8 rounded-full transition-all hover:bg-cyan-400 active:scale-95 shadow-lg"
              >
                REBOOT DRIVE
              </button>
              <button 
                onClick={() => setView(GameView.START)}
                className="w-full text-zinc-500 hover:text-white transition-colors py-2 text-xs font-orbitron uppercase tracking-widest"
              >
                RETURN TO GARAGE
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <footer className="mt-12 text-[10px] text-zinc-600 font-orbitron tracking-[0.3em] uppercase opacity-50">
        Grid Protocol v2.5 // Gemini 3 Flash
      </footer>
    </div>
  );
};

export default App;
