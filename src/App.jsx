import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Ghost, Skull, Brain, Eye, Zap, Volume2, ShoppingCart, X, AlertTriangle, Terminal } from "lucide-react";

const WORDS = [
  "it never stops", "can you hear them?", "make it end", "worthless", "void", "null", 
  "they are watching", "don\u0027t look behind you", "fail", "error", "panic", "suffocate",
  "drown", "silence is loud", "broken", "glitch", "static", "rot", "decay", "alone"
];

const POPUP_MESSAGES = [
  "SYSTEM FAILURE", "NO ESCAPE", "BUY HAPPINESS", "THEY KNOW", "LOOK BEHIND YOU", 
  "CONNECTION LOST", "SANITY NOT FOUND", "ERROR 404: HOPE", "IGNORE ME", "CLICK ME"
];

const SHOP_ITEMS = [
  { id: "meds", name: "MEDS", cost: 50, desc: "+20 SANITY", icon: <Brain size={16} /> },
  { id: "silence", name: "SILENCE", cost: 100, desc: "CLEAR VOICES", icon: <Volume2 size={16} /> },
  { id: "purge", name: "PURGE", cost: 150, desc: "CLOSE POPUPS", icon: <X size={16} /> },
  { id: "truth", name: "THE TRUTH", cost: 666, desc: "DO NOT BUY", icon: <Eye size={16} /> }
];

const App = () => {
  const [sanity, setSanity] = useState(100);
  const [voices, setVoices] = useState([]);
  const [screams, setScreams] = useState(0);
  const [timeAlive, setTimeAlive] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [currency, setCurrency] = useState(0);
  const [shopOpen, setShopOpen] = useState(false);
  const [popups, setPopups] = useState([]);
  const [difficulty, setDifficulty] = useState(1);
  
  const containerRef = useRef(null);

  // Time tracking
  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setTimeAlive(prev => prev + 1);
      setDifficulty(prev => prev + 0.05);
      // Passive sanity drain increases with time
      setSanity(prev => Math.max(0, prev - (0.5 * (1 + timeAlive / 60))));
    }, 1000);
    return () => clearInterval(interval);
  }, [gameOver, timeAlive]);

  // Voice spawning
  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      if (Math.random() > (sanity / 200) / difficulty) {
        addVoice();
      }
    }, 500);
    return () => clearInterval(interval);
  }, [sanity, gameOver, difficulty]);

  // Popups spawning
  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      if (Math.random() < 0.2 * difficulty) {
        addPopup();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [gameOver, difficulty]);

  // Check death
  useEffect(() => {
    if (sanity <= 0) setGameOver(true);
  }, [sanity]);

  const addVoice = () => {
    const id = Math.random().toString(36);
    const text = WORDS[Math.floor(Math.random() * WORDS.length)];
    const x = Math.random() * 90;
    const y = Math.random() * 90;
    setVoices((prev) => [...prev, { id, text, x, y }]);
    setTimeout(() => {
      setVoices((prev) => prev.filter((v) => v.id !== id));
    }, 3000);
  };

  const addPopup = () => {
    const id = Math.random().toString(36);
    const text = POPUP_MESSAGES[Math.floor(Math.random() * POPUP_MESSAGES.length)];
    const x = Math.random() * 60 + 20; // Keep somewhat central
    const y = Math.random() * 60 + 20;
    setPopups(prev => [...prev, { id, text, x, y }]);
  };

  const closePopup = (id) => {
    setPopups(prev => prev.filter(p => p.id !== id));
    setCurrency(prev => prev + 5);
  };

  const scream = () => {
    if (gameOver) return;
    setSanity((prev) => Math.min(100, prev + 15));
    setScreams((prev) => prev + 1);
    setCurrency((prev) => prev + Math.floor(Math.random() * 10) + 5);
    setShaking(true);
    
    // Clear nearby voices
    setVoices(prev => prev.filter(() => Math.random() > 0.5));
    
    setTimeout(() => setShaking(false), 200);
  };

  const buyItem = (item) => {
    if (currency >= item.cost) {
      setCurrency(prev => prev - item.cost);
      
      switch(item.id) {
        case "meds":
          setSanity(prev => Math.min(100, prev + 20));
          break;
        case "silence":
          setVoices([]);
          break;
        case "purge":
          setPopups([]);
          break;
        case "truth":
          setSanity(0); // Instant death
          break;
      }
    }
  };

  const reset = () => {
    setSanity(100);
    setScreams(0);
    setTimeAlive(0);
    setVoices([]);
    setPopups([]);
    setCurrency(0);
    setDifficulty(1);
    setGameOver(false);
  };

  return (
    <div 
      className={`min-h-screen bg-black text-red-600 font-mono overflow-hidden relative selection:bg-red-900 ${shaking ? "animate-pulse" : ""}`}
      ref={containerRef}
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{backgroundImage: "url(https://grainy-gradients.vercel.app/noise.svg)"}}></div>
      
      {/* HUD */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-50 pointer-events-none">
        <div className="bg-black/80 p-2 border border-red-900 backdrop-blur-sm">
          <p className="text-xl font-bold">{timeAlive.toFixed(1)}s</p>
          <p className="text-xs text-gray-500">SURVIVAL TIME</p>
        </div>
        
        <div className="bg-black/80 p-2 border border-red-900 backdrop-blur-sm pointer-events-auto cursor-pointer hover:bg-red-900/20 transition-colors" onClick={() => setShopOpen(!shopOpen)}>
          <div className="flex items-center gap-2">
            <span className="text-yellow-600 font-bold">${currency}</span>
            <ShoppingCart size={20} />
          </div>
          <p className="text-xs text-gray-500 text-right">VOID_TOKENS</p>
        </div>
      </div>

      {/* SHOP MODAL */}
      <AnimatePresence>
        {shopOpen && (
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="absolute right-0 top-16 bottom-0 w-64 bg-black/95 border-l border-red-900 z-40 p-4 overflow-y-auto"
          >
            <h2 className="text-xl font-bold mb-4 border-b border-red-900 pb-2">BLACK_MARKET</h2>
            <div className="space-y-4">
              {SHOP_ITEMS.map(item => (
                <button 
                  key={item.id}
                  onClick={() => buyItem(item)}
                  disabled={currency < item.cost}
                  className={`w-full p-3 border ${currency >= item.cost ? "border-red-700 hover:bg-red-900/30" : "border-gray-800 opacity-50 cursor-not-allowed"} text-left transition-all`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold flex items-center gap-2">{item.icon} {item.name}</span>
                    <span className="text-yellow-600">${item.cost}</span>
                  </div>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </button>
              ))}
            </div>
            <p className="mt-8 text-xs text-gray-600 text-center">NO REFUNDS IN HELL</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col items-center justify-center h-screen p-4">
        {!gameOver ? (
          <div className="w-full max-w-md space-y-8">
            <div className="text-center mb-12">
               <h1 className="text-4xl font-bold tracking-tighter glitch-text opacity-50">MENTAL_DECAY</h1>
            </div>

            <div className="relative h-8 bg-gray-900 border border-red-900/30 rounded overflow-hidden">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-900 to-red-600"
                initial={{ width: "100%" }}
                animate={{ width: `${sanity}%` }}
                transition={{ type: "tween", ease: "linear" }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white mix-blend-difference z-10">
                SANITY: {Math.floor(sanity)}%
              </div>
            </div>

            <div className="flex justify-center">
               <button 
                onClick={scream}
                className="group relative px-12 py-6 bg-transparent border border-red-600 text-red-600 hover:bg-red-600 hover:text-black transition-all duration-100 active:scale-95 rounded-sm uppercase tracking-widest font-bold text-2xl shadow-[0_0_15px_rgba(220,38,38,0.5)] hover:shadow-[0_0_50px_rgba(220,38,38,0.9)] z-20"
              >
                <span className="flex items-center gap-3">
                  <Volume2 className="w-8 h-8" /> SCREAM
                </span>
              </button>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 bg-black/80 p-8 border border-red-900 backdrop-blur-sm z-50 max-w-lg w-full"
          >
            <Skull className="w-24 h-24 mx-auto text-red-800 animate-pulse" />
            <h2 className="text-4xl font-bold glitch-text">SYSTEM FAILURE</h2>
            <div className="grid grid-cols-2 gap-4 text-sm border-t border-b border-red-900 py-4 my-4">
               <div>TIME: {timeAlive}s</div>
               <div>SCREAMS: {screams}</div>
            </div>
            <p className="text-gray-400">The noise became too loud.</p>
            <button 
              onClick={reset}
              className="w-full px-6 py-4 bg-red-900/20 border border-red-900 text-red-500 hover:bg-red-900 hover:text-white transition-colors uppercase font-bold tracking-widest"
            >
              REBOOT_MIND.EXE
            </button>
          </motion.div>
        )}
      </div>

      {/* POPUPS */}
      <AnimatePresence>
        {popups.map((popup) => (
          <motion.div
            key={popup.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute z-30 bg-gray-200 text-black p-0 border-2 border-white shadow-xl w-64 select-none cursor-move"
            style={{ top: `${popup.y}%`, left: `${popup.x}%` }}
            drag
            dragMomentum={false}
          >
            <div className="bg-blue-800 text-white text-xs px-2 py-1 flex justify-between items-center">
              <span>System Alert</span>
              <button onClick={() => closePopup(popup.id)} className="hover:bg-red-500 px-1">X</button>
            </div>
            <div className="p-4 flex flex-col items-center gap-2">
              <AlertTriangle className="text-yellow-600 w-8 h-8" />
              <p className="text-sm font-bold text-center uppercase">{popup.text}</p>
              <button onClick={() => closePopup(popup.id)} className="mt-2 text-xs border border-black px-4 py-1 hover:bg-black hover:text-white transition-colors">
                OK
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* VOICES */}
      <AnimatePresence>
        {voices.map((voice) => (
          <motion.div
            key={voice.id}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1, x: Math.random() * 20 - 10 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="absolute text-sm md:text-xl font-bold pointer-events-none opacity-40 mix-blend-difference whitespace-nowrap z-0"
            style={{ top: `${voice.y}%`, left: `${voice.x}%`, color: Math.random() > 0.5 ? "#ef4444" : "#ffffff" }}
          >
            {voice.text}
          </motion.div>
        ))}
      </AnimatePresence>
      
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
