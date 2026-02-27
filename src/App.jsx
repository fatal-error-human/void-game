import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ghost, Skull, Brain, Eye, Zap, Volume2, VolumeX } from "lucide-react";

const WORDS = [
  "it never stops", "can you hear them?", "make it end", "worthless", "void", "null", 
  "they are watching", "don\u0027t look behind you", "fail", "error", "panic", "suffocate",
  "drown", "silence is loud", "broken", "glitch", "static", "rot", "decay", "alone"
];

const App = () => {
  const [sanity, setSanity] = useState(100);
  const [voices, setVoices] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (gameOver) return;
    const sanityInterval = setInterval(() => {
      setSanity((prev) => Math.max(0, prev - (0.5 + score * 0.01)));
    }, 100);

    const voiceInterval = setInterval(() => {
      if (Math.random() > (sanity / 150)) {
        addVoice();
      }
    }, 1000);

    return () => {
      clearInterval(sanityInterval);
      clearInterval(voiceInterval);
    };
  }, [sanity, gameOver, score]);

  useEffect(() => {
    if (sanity <= 0) setGameOver(true);
  }, [sanity]);

  const addVoice = () => {
    const id = Math.random().toString(36);
    const text = WORDS[Math.floor(Math.random() * WORDS.length)];
    const x = Math.random() * 80 + 10;
    const y = Math.random() * 80 + 10;
    setVoices((prev) => [...prev, { id, text, x, y }]);
    setTimeout(() => {
      setVoices((prev) => prev.filter((v) => v.id !== id));
    }, 3000);
  };

  const scream = () => {
    if (gameOver) return;
    setSanity((prev) => Math.min(100, prev + 10));
    setScore((prev) => prev + 1);
    setShaking(true);
    setVoices([]);
    setTimeout(() => setShaking(false), 200);
  };

  const reset = () => {
    setSanity(100);
    setScore(0);
    setVoices([]);
    setGameOver(false);
  };

  return (
    <div 
      className={`min-h-screen bg-black text-red-600 font-mono overflow-hidden relative selection:bg-red-900 ${shaking ? "animate-pulse" : ""}`}
      ref={containerRef}
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{backgroundImage: "url(https://grainy-gradients.vercel.app/noise.svg)"}}></div>
      
      <div className="relative z-10 flex flex-col items-center justify-center h-screen p-4">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter glitch-text mb-2">MENTAL_DECAY_SIMULATOR</h1>
          <p className="text-sm opacity-50">survive the noise. do not let the void consume you.</p>
        </div>

        {!gameOver ? (
          <div className="w-full max-w-md space-y-8">
            <div className="relative h-6 bg-gray-900 border border-red-900/30 rounded overflow-hidden">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-red-700"
                initial={{ width: "100%" }}
                animate={{ width: `${sanity}%` }}
                transition={{ type: "tween", ease: "linear" }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white mix-blend-difference">
                SANITY: {Math.floor(sanity)}%
              </div>
            </div>

            <div className="flex justify-center">
               <button 
                onClick={scream}
                className="group relative px-8 py-4 bg-transparent border border-red-600 text-red-600 hover:bg-red-600 hover:text-black transition-all duration-100 active:scale-95 rounded-sm uppercase tracking-widest font-bold text-xl shadow-[0_0_15px_rgba(220,38,38,0.5)] hover:shadow-[0_0_30px_rgba(220,38,38,0.8)]"
              >
                <span className="flex items-center gap-2">
                  <Volume2 className="w-6 h-6" /> SCREAM
                </span>
                <div className="absolute inset-0 bg-red-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>
            </div>

            <div className="text-center mt-4">
              <p className="text-xs text-gray-500">SCORE: {score} seconds survived</p>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 bg-black/80 p-8 border border-red-900 backdrop-blur-sm"
          >
            <Skull className="w-24 h-24 mx-auto text-red-800 animate-bounce" />
            <h2 className="text-3xl font-bold">THE VOID HAS WON</h2>
            <p>You survived for {score} seconds before the silence took over.</p>
            <button 
              onClick={reset}
              className="px-6 py-2 bg-red-900/20 border border-red-900 text-red-500 hover:bg-red-900 hover:text-white transition-colors"
            >
              TRY_AGAIN?
            </button>
          </motion.div>
        )}

        <AnimatePresence>
          {voices.map((voice) => (
            <motion.div
              key={voice.id}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1, x: Math.random() * 20 - 10 }}
              exit={{ opacity: 0, scale: 1.5 }}
              className="absolute text-sm md:text-xl font-bold pointer-events-none opacity-60 mix-blend-difference whitespace-nowrap"
              style={{ top: `${voice.y}%`, left: `${voice.x}%`, color: Math.random() > 0.5 ? "#ef4444" : "#ffffff" }}
            >
              {voice.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="fixed bottom-4 right-4 text-xs text-gray-700 select-none">
        v1.0.0 // fatal-error-human
      </div>
      
      <style jsx global>{`
        @keyframes glitch {
          0% { transform: translate(0) }
          20% { transform: translate(-2px, 2px) }
          40% { transform: translate(-2px, -2px) }
          60% { transform: translate(2px, 2px) }
          80% { transform: translate(2px, -2px) }
          100% { transform: translate(0) }
        }
        .glitch-text:hover {
          animation: glitch 0.2s infinite;
        }
      `}</style>
    </div>
  );
};

export default App;
