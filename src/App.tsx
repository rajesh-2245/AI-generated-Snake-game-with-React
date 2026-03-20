import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Trophy, Gamepad2, Music } from 'lucide-react';

// --- Types ---
interface Point {
  x: number;
  y: number;
}

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };
const GAME_SPEED = 120;

const TRACKS: Track[] = [
  {
    id: 1,
    title: "Cybernetic Dreams",
    artist: "AI Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/cyber/200/200"
  },
  {
    id: 2,
    title: "Neon Pulse",
    artist: "Digital Ghost",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/neon/200/200"
  },
  {
    id: 3,
    title: "Midnight Protocol",
    artist: "Neural Network",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/protocol/200/200"
  }
];

// --- Components ---

export default function App() {
  // Game State
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const lastDirectionRef = useRef<Point>(INITIAL_DIRECTION);

  // Music State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Game Logic ---
  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake(prevSnake => {
      lastDirectionRef.current = direction;
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE
      };

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isPaused, isGameOver, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const currentDir = lastDirectionRef.current;
      switch (e.key) {
        case 'ArrowUp': if (currentDir.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (currentDir.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (currentDir.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (currentDir.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
        case 'Enter': if (isGameOver) resetGame(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((currentTrackIndex + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((currentTrackIndex - 1 + TRACKS.length) % TRACKS.length);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden tear-effect">
      {/* Retro Overlays */}
      <div className="static-overlay" />
      <div className="scanlines" />

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-12 text-center z-10"
      >
        <h1 className="text-4xl md:text-6xl font-pixel neon-text-blue glitch-text mb-4" data-text="NEURAL_SNAKE.EXE">
          NEURAL_SNAKE.EXE
        </h1>
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-xl font-sans tracking-[0.2em]">
          <span className="flex items-center gap-3 text-glitch-magenta">
            <Trophy size={20} /> PEAK_EFFICIENCY: {highScore}
          </span>
          <span className="hidden md:block text-glitch-cyan opacity-30">|</span>
          <span className="flex items-center gap-3 text-glitch-cyan">
            <Gamepad2 size={20} /> DATA_YIELD: {score}
          </span>
        </div>
      </motion.div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-12 items-center justify-center z-10 w-full max-w-7xl">
        
        {/* Left Panel: System Status */}
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="hidden lg:flex flex-col gap-8 w-72"
        >
          <div className="p-6 glitch-border bg-black/80 backdrop-blur-md">
            <div className="aspect-square border-2 border-glitch-cyan mb-6 relative overflow-hidden">
              <img 
                src={TRACKS[currentTrackIndex].cover} 
                alt="Cover" 
                className="w-full h-full object-cover grayscale contrast-200"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-glitch-cyan/20 mix-blend-overlay" />
            </div>
            <h3 className="text-2xl font-pixel text-glitch-magenta truncate mb-2">{TRACKS[currentTrackIndex].title}</h3>
            <p className="text-glitch-cyan text-lg opacity-80 tracking-widest">SOURCE: {TRACKS[currentTrackIndex].artist}</p>
          </div>

          <div className="p-6 glitch-border bg-black/80 backdrop-blur-md">
            <h4 className="text-sm font-pixel text-glitch-magenta mb-4 tracking-tighter">CORE_PROTOCOLS</h4>
            <ul className="text-lg space-y-3 text-glitch-cyan/70 font-sans">
              <li>{`> [VECTORS] NAVIGATE`}</li>
              <li>{`> [SPACE] HALT_PROCESS`}</li>
              <li>{`> [ENTER] REBOOT_SYSTEM`}</li>
            </ul>
          </div>
        </motion.div>

        {/* Center Panel: Game Matrix */}
        <div className="relative">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-2 glitch-border bg-black"
          >
            <div className="bg-black relative overflow-hidden" style={{ width: '400px', height: '400px' }}>
              {/* Grid Background */}
              <div className="absolute inset-0 opacity-20 pointer-events-none" 
                style={{ 
                  backgroundImage: `linear-gradient(var(--color-glitch-cyan) 1px, transparent 1px), linear-gradient(90deg, var(--color-glitch-cyan) 1px, transparent 1px)`,
                  backgroundSize: '20px 20px'
                }} 
              />

              {/* Snake */}
              {snake.map((segment, i) => {
                const opacity = Math.max(0.3, 1 - (i / snake.length));
                return (
                  <motion.div
                    key={i}
                    initial={false}
                    animate={{ x: segment.x * 20, y: segment.y * 20 }}
                    transition={{ type: 'tween', duration: 0.12 }}
                    className={`absolute w-5 h-5 border border-black ${i === 0 ? 'bg-glitch-cyan' : 'bg-glitch-cyan/40'}`}
                    style={{ 
                      opacity,
                      boxShadow: i === 0 ? '0 0 15px var(--color-glitch-cyan)' : 'none',
                      zIndex: snake.length - i
                    }}
                  />
                );
              })}

              {/* Food */}
              <motion.div
                animate={{ 
                  opacity: [1, 0.5, 1],
                  scale: [1, 1.2, 1]
                }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="absolute w-5 h-5 bg-glitch-magenta shadow-[0_0_20px_var(--color-glitch-magenta)]"
                style={{ 
                  left: food.x * 20, 
                  top: food.y * 20,
                  zIndex: 50
                }}
              />

              {/* Overlays */}
              <AnimatePresence>
                {isPaused && !isGameOver && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/90 flex items-center justify-center flex-col"
                  >
                    <button 
                      onClick={() => setIsPaused(false)}
                      className="p-8 glitch-border bg-glitch-cyan text-black hover:bg-glitch-magenta hover:text-white transition-all font-pixel text-xl"
                    >
                      RESUME
                    </button>
                    <p className="mt-6 font-pixel text-glitch-magenta animate-pulse text-sm">SYSTEM_IDLE</p>
                  </motion.div>
                )}

                {isGameOver && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-black/95 flex items-center justify-center flex-col p-8 text-center"
                  >
                    <h2 className="text-4xl font-pixel text-glitch-magenta mb-4 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                    <p className="text-glitch-cyan mb-8 text-2xl tracking-[0.3em]">YIELD: {score}</p>
                    <button 
                      onClick={resetGame}
                      className="px-10 py-4 glitch-border bg-glitch-magenta text-white font-pixel text-lg hover:bg-glitch-cyan hover:text-black transition-all"
                    >
                      REBOOT
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Right Panel: Data Nodes */}
        <motion.div 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="hidden lg:flex flex-col gap-6 w-72"
        >
          <div className="p-6 glitch-border bg-black/80 backdrop-blur-md h-full">
            <h4 className="text-sm font-pixel text-glitch-magenta mb-6 flex items-center gap-3">
              <Music size={18} /> AUDIO_NODES
            </h4>
            <div className="space-y-4">
              {TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => {
                    setCurrentTrackIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full p-4 text-left transition-all border-l-4 ${
                    currentTrackIndex === idx 
                    ? 'border-glitch-magenta bg-glitch-magenta/10 text-glitch-magenta' 
                    : 'border-glitch-cyan/20 hover:border-glitch-cyan text-glitch-cyan/50'
                  }`}
                >
                  <p className="text-xl font-sans font-bold truncate tracking-widest">{track.title}</p>
                  <p className="text-sm opacity-60 font-mono mt-1 uppercase">{track.artist}</p>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Interface Bar */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 p-6 z-50"
      >
        <div className="max-w-5xl mx-auto glitch-border bg-black/90 p-6 flex items-center justify-between">
          {/* Node Info */}
          <div className="flex items-center gap-6 w-1/3">
            <div className="w-16 h-16 border-2 border-glitch-magenta flex-shrink-0 relative">
              <img 
                src={TRACKS[currentTrackIndex].cover} 
                alt="Cover" 
                className={`w-full h-full object-cover grayscale ${isPlaying ? 'animate-pulse' : ''}`}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-glitch-magenta/20 mix-blend-color" />
            </div>
            <div className="hidden sm:block min-w-0">
              <h4 className="text-xl font-pixel text-glitch-magenta truncate">{TRACKS[currentTrackIndex].title}</h4>
              <p className="text-lg text-glitch-cyan opacity-70 tracking-widest uppercase">NODE_{currentTrackIndex + 1}</p>
            </div>
          </div>

          {/* Core Controls */}
          <div className="flex items-center gap-10">
            <button onClick={prevTrack} className="text-glitch-cyan hover:text-glitch-magenta transition-colors">
              <SkipBack size={32} />
            </button>
            <button 
              onClick={togglePlay}
              className="w-16 h-16 glitch-border bg-glitch-cyan text-black flex items-center justify-center hover:bg-glitch-magenta hover:text-white transition-all shadow-[0_0_15px_rgba(0,255,255,0.5)]"
            >
              {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
            </button>
            <button onClick={nextTrack} className="text-glitch-cyan hover:text-glitch-magenta transition-colors">
              <SkipForward size={32} />
            </button>
          </div>

          {/* Signal Level */}
          <div className="flex items-center justify-end gap-6 w-1/3 text-glitch-cyan">
            <Volume2 size={24} />
            <div className="w-32 h-2 border border-glitch-cyan p-[2px] hidden md:block">
              <div className="w-2/3 h-full bg-glitch-magenta" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={TRACKS[currentTrackIndex].url}
        onEnded={nextTrack}
      />
    </div>
  );
}
