/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { 
  Compass, 
  Lightbulb, 
  Cpu, 
  Layers, 
  MapPin, 
  Eye, 
  Wrench, 
  Flame, 
  BookOpen, 
  Zap, 
  ArrowLeft,
  ChevronDown,
  Tv,
  Sparkles,
  Heart
} from 'lucide-react';
import { audio } from '../utils/audio';

interface PersonalProfileViewProps {
  onBackToProfessional: () => void;
  onEnterGameMode: () => void;
}

export default function PersonalProfileView({ onBackToProfessional, onEnterGameMode }: PersonalProfileViewProps) {
  const [activeTitle, setActiveTitle] = useState<'Explorer' | 'Thinker' | 'Builder' | 'Analyst' | 'Driver'>('Explorer');
  const [garageHovered, setGarageHovered] = useState(false);
  const [animeQuoteIndex, setAnimeQuoteIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Monitor scrolling to dynamically unlock character titles
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const scrollPos = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = scrollPos / (totalHeight || 1);

      if (scrollPercent < 0.2) {
        setActiveTitle('Explorer');
      } else if (scrollPercent < 0.4) {
        setActiveTitle('Thinker');
      } else if (scrollPercent < 0.6) {
        setActiveTitle('Builder');
      } else if (scrollPercent < 0.8) {
        setActiveTitle('Analyst');
      } else {
        setActiveTitle('Driver');
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGarageClick = () => {
    audio.playBoost();
    onEnterGameMode();
  };

  const animeQuotes = [
    {
      show: "Naruto & Haikyuu!!",
      lesson: "Learning is key to growth. Never stop grinding, even when you face defeat.",
      context: "True mastery comes from failing, learning, and constantly evolving. Every single effort counts!"
    },
    {
      show: "Dr. Stone",
      lesson: "One step at a time. Diligence and science beats pure, raw talent.",
      context: "Acquiring exhaustive knowledge systematically lets you accomplish absolute miracles."
    },
    {
      show: "Hunter x Hunter",
      lesson: "You should enjoy the little detours. That's where you'll find the things more important than what you want.",
      context: "Every tiny side path, random skill, or niche topic builds into your ultimate superpower."
    },
    {
      show: "Fullmetal Alchemist",
      lesson: "Equivalent Exchange: You cannot gain something without first giving something.",
      context: "To excel at anything in life, we must commit our hearts and dedicate true devotion to learning."
    }
  ];

  const handleNextAnimeLesson = () => {
    audio.playCoin();
    setAnimeQuoteIndex(prev => (prev + 1) % animeQuotes.length);
  };

  const thoughtsWall = [
    {
      id: 1,
      title: "The Physics of Slip Angles",
      category: "Physics & Speed",
      body: "Observing static vs kinetic friction coefficients on rainy pavement. Drift angles stabilize at the delicate tipping point where rubber shear force balances lateral momentum.",
      icon: Flame,
      color: "border-orange-500/20 text-orange-400"
    },
    {
      id: 2,
      title: "Cadence under Gaslights",
      category: "Cycling",
      body: "Pedaling at a high 95 RPM cadence through sleepy forest villages. The silence amplifies the clean mechanics of the chain, releasing stress and clarifying thoughts.",
      icon: Compass,
      color: "border-teal-500/20 text-teal-400"
    },
    {
      id: 3,
      title: "Discrete State Automation",
      category: "Robotics",
      body: "Mapping micro-controller interrupts to parse rapid high-frequency optical encoders. Bridging code to dynamic spatial awareness feels incredibly rewarding.",
      icon: Cpu,
      color: "border-yellow-500/20 text-yellow-400"
    },
    {
      id: 4,
      title: "Resonant Oscillator Coils",
      category: "Electronics",
      body: "Winding inductor coils by hand. Realizing that the subtle micro-henry tolerances determine the sweet retro acoustic warmth of early synthesisers.",
      icon: Wrench,
      color: "border-blue-500/20 text-blue-400"
    },
    {
      id: 5,
      title: "Anime & Lifelong Learning Mastery",
      category: "Anime & Mindset",
      body: "I love watching anime, and it has taught me that learning everything is key in life. Constantly growing, mastering new domains, and remaining endlessly curious is our greatest superpower.",
      icon: Tv,
      color: "border-purple-500/20 text-purple-400"
    }
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-neutral-950 text-neutral-200 font-kalam relative overflow-hidden pb-32 text-md tracking-wide leading-relaxed">
      {/* Late night street background overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-yellow-950/15 via-neutral-950 to-neutral-950 pointer-events-none" />

      {/* Streetlight glow center-right */}
      <div className="absolute top-[350px] right-1/4 w-[400px] h-[400px] bg-yellow-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Retro Avatar Sidebar / Widget */}
      <div className="fixed bottom-6 right-6 z-50 bg-neutral-900/90 border border-yellow-500/20 rounded-xl p-4 shadow-xl flex items-center space-x-4 max-w-sm backdrop-blur-md">
        <div className="relative">
          <div className="w-14 h-14 rounded-lg bg-neutral-800 border-2 border-yellow-500/30 flex items-center justify-center overflow-hidden">
            {/* SVG Ninja Wanderer Character Sprite */}
            <svg viewBox="0 0 100 100" className="w-12 h-12 text-yellow-400">
              {/* Mask/Hood */}
              <rect x="25" y="25" width="50" height="50" rx="10" fill="#2d2d2d" stroke="#f59e0b" strokeWidth="2" />
              {/* Eyes Wrap */}
              <rect x="25" y="42" width="50" height="12" fill="#171717" />
              {/* Glowing Eyes */}
              <circle cx="40" cy="48" r="3" fill="#eab308" className="animate-pulse" />
              <circle cx="60" cy="48" r="3" fill="#eab308" className="animate-pulse" />
              {/* Explorer Hat or Mask line */}
              <path d="M25 35 Q50 30 75 35" stroke="#f59e0b" strokeWidth="2" fill="none" />
              {/* Scarf / Wanderer Collar */}
              <path d="M30 70 Q50 82 70 70" fill="#b45309" />
            </svg>
          </div>
          {/* Title-based active indicator light */}
          <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
          </span>
        </div>

        <div>
          <div className="text-[10px] font-mono text-yellow-500 tracking-widest uppercase">CHARACTER STATS</div>
          <div className="font-bold text-neutral-100 text-sm">Asutosh Rath</div>
          <div className="text-xs font-mono text-neutral-400 flex items-center space-x-1.5 mt-0.5">
            <span className="px-1.5 py-0.5 bg-yellow-500/10 border border-yellow-500/30 rounded text-yellow-400">
              Lv. {activeTitle === 'Explorer' ? '1' : activeTitle === 'Thinker' ? '2' : activeTitle === 'Builder' ? '3' : activeTitle === 'Analyst' ? '4' : '5'}
            </span>
            <span className="font-bold text-neutral-200">{activeTitle.toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* HEADER SECTION */}
      <nav className="p-6 flex flex-col sm:flex-row justify-between items-center relative z-10 max-w-6xl mx-auto gap-4">
        <button 
          onClick={onBackToProfessional}
          className="flex items-center space-x-2 text-sm text-neutral-400 hover:text-yellow-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Professional Site</span>
        </button>

        {/* Playful Handwritten Signature Logo */}
        <div className="flex items-center space-x-2 bg-neutral-900/60 border border-neutral-800/80 px-4 py-2 rounded-xl">
          <span className="text-2xl text-yellow-400 font-handwritten select-none animate-pulse">✎</span>
          <span className="text-xl text-yellow-500 font-handwritten tracking-wide font-normal">
            Asutosh's Notebook
          </span>
          <span className="text-neutral-500 text-xs">// EST. 2000</span>
        </div>
      </nav>

      <header className="max-w-4xl mx-auto px-6 pt-16 pb-24 text-center space-y-6 relative z-10">
        <div className="inline-flex py-1 px-3 bg-neutral-900/80 border border-neutral-800 rounded-full text-xs text-neutral-400">
          ✨ Welcome to my Playful Private Logbook
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-wide text-yellow-400 select-none font-handwritten">
          Late Night Roads, Quiet Minds.
        </h1>
        <p className="text-neutral-300 max-w-xl mx-auto text-xl leading-relaxed font-normal">
          Behind the structured dashboards and regression models is a mind stimulated by open spaces, winding trails, 
          the tangible snap of physical electronics, and learning everything life throws at me!
        </p>

        <div className="flex justify-center pt-4">
          <div className="animate-bounce p-2 bg-neutral-900 rounded-full border border-neutral-800">
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          </div>
        </div>
      </header>

      {/* DETAILED CONTENT BLOCKS */}
      <main className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-12 relative z-10">
        
        {/* LEFT COLUMN: CYCLING, PHYSICS, ROBOTICS & ELECTRONICS */}
        <div className="md:col-span-8 space-y-20">
          
          {/* CYCLING */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-lg">
                <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '40s' }} />
              </div>
              <h2 className="text-2xl font-bold font-handwritten tracking-wide text-yellow-400">✧ 01. Cycling: Pure Wind & Countrysides</h2>
            </div>
            <p className="text-neutral-400 leading-relaxed text-sm">
              I don't ride for racing times, telemetry dashboards, or modern aerodynamic jerseys. 
              I cycle to find empty roads. Winding through villages, rural lanes near Bhubaneswar, or crossing quiet bridges when the rest of the world is asleep. 
              It is exploration cycling—experiencing the raw environment, the change of temperatures, and the rhythmic flow of mechanical gears.
            </p>
          </section>

          {/* PHYSICS */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-lg">
                <Lightbulb className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold font-handwritten tracking-wide text-yellow-400">✧ 02. Observational Physics</h2>
            </div>
            <p className="text-neutral-400 leading-relaxed text-sm">
              Everything behaves according strictly to kinetic conservation. When I watch heavy machinery move, cars corner, or water flow, 
              I visualize the vectors, static friction coefficients, drag values, and rotational kinetic energies at play. 
              Seeing mathematical, physics-based truth manifest directly in everyday life keeps my programming precise and grounded in reality.
            </p>
          </section>

          {/* ROBOTICS & ELECTRONICS */}
          <section className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-lg">
                <Cpu className="w-5 h-5 animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold font-handwritten tracking-wide text-yellow-400">✧ 03. Embedded Robotics & Circuits</h2>
            </div>
            <p className="text-neutral-400 leading-relaxed text-sm">
              There is an unique, elegant bridge when code instructs a physical servo, radar, or infrared sensor. My future goal is 
              designing highly autonomous micro-robots. I love building hardware prototypes, routing discrete circuits on protoboards, 
              soldering connections, and debugging microprocessor memory allocations directly. Making abstract software control actual atoms of metal.
            </p>
            
            {/* Visual preview list of physical elements */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded text-xs text-neutral-400 space-y-1">
                <strong className="text-neutral-200 font-mono block">Current bench setup:</strong>
                <p>• Arduino Nano v3 microcontrollers</p>
                <p>• Ultrasonic spatial sensors (HC-SR04)</p>
                <p>• Solderless logic boards & variable diodes</p>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded text-xs text-neutral-400 space-y-1">
                <strong className="text-neutral-200 font-mono block">System Objectives:</strong>
                <p>• Deepen knowledge in PID feedback controllers</p>
                <p>• Implement real-time Kalman filtering loops</p>
                <p>• Integrate Bluetooth transceivers cleanly</p>
              </div>
            </div>
          </section>

          {/* CARS & SPEED */}
          <section id="cars" className="space-y-4 relative">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-lg">
                <Flame className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold font-handwritten tracking-wide text-yellow-400">✧ 04. Speed & JDM Racing Culture</h2>
            </div>
            <p className="text-neutral-400 leading-relaxed text-sm">
              For as long as I can recall, the aesthetics of pre-2010 street vehicles have captivated me. 
              The mechanical feedback, short shifter mechanical snaps, structural chassis weights, and the history of tuner performance. 
              It is not about reckless racing—it is about the engineering connection between the driver, the engine piston velocity, and the tarmac below.
            </p>
          </section>

          {/* CURIOSITY WALL */}
          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-lg">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-3xl font-bold font-handwritten tracking-wide text-yellow-400">✧ 05. The Curiosity Wall</h2>
              </div>
            </div>

            <p className="text-xs text-neutral-500 font-mono italic">
              Thoughts, observations, and deep research notes scribbled on the walls of my mind.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {thoughtsWall.map(thought => {
                const ItemIcon = thought.icon;
                return (
                  <div key={thought.id} className="bg-neutral-900/60 p-5 rounded-lg border border-neutral-800 hover:border-neutral-700 transition-all flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-yellow-500">// {thought.category}</span>
                        <span className="text-neutral-600">ID: 0{thought.id}</span>
                      </div>
                      <h4 className="font-bold text-neutral-200 text-sm font-mono">{thought.title}</h4>
                      <p className="text-xs text-neutral-400 leading-relaxed">{thought.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN: DISCOVERY INTERACTIVE ELEMENTS & THE SECOND EASTER EGG (GARAGE DOOR) */}
        <div className="md:col-span-4 space-y-12">
          
          {/* PLAYFUL INTERACTIVE ANIME SECTION */}
          <div className="bg-neutral-900/80 border border-neutral-800 p-6 rounded-xl flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-purple-500/10 border-2 border-purple-500/30 flex items-center justify-center text-purple-400 animate-pulse">
                <Tv className="w-8 h-8" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-purple-500 flex items-center justify-center text-[8px] text-white">✦</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-xl text-purple-400 font-handwritten block font-semibold">
                🍥 Anime Philosophy
              </span>
              <p className="text-neutral-300 text-sm leading-relaxed">
                "Learning everything is key in life!" I watch and learn profound lessons of growth from anime.
              </p>
            </div>

            <div 
              onClick={handleNextAnimeLesson}
              className="w-full relative py-4 px-3 rounded-lg bg-neutral-950 border border-neutral-800 hover:border-purple-500/40 hover:bg-neutral-900/20 cursor-pointer select-none transition-all duration-300 group"
            >
              <div className="text-xs text-purple-400/80 font-bold mb-1 uppercase tracking-wider block">
                ✦ Lessons from {animeQuotes[animeQuoteIndex].show} ✦
              </div>
              <p className="text-neutral-200 text-sm font-handwritten font-normal italic px-2">
                "{animeQuotes[animeQuoteIndex].lesson}"
              </p>
              <p className="text-[11px] text-neutral-400 mt-2 font-normal leading-relaxed px-1">
                {animeQuotes[animeQuoteIndex].context}
              </p>
              
              <div className="mt-3 text-[10px] text-purple-400/60 font-semibold group-hover:text-purple-400">
                ✦ Click for Next Lesson ✦
              </div>
            </div>
          </div>

          {/* THE CORE SECRET: OLD TUNER RACE GARAGE ENTRYPOINT */}
          <div className="bg-neutral-900/50 border border-neutral-800/80 hover:border-yellow-500/30 rounded-xl p-6 transition-all duration-500 flex flex-col items-center text-center space-y-6">
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] text-yellow-500 tracking-widest uppercase block font-bold">INTELLIGENCE MAP CLUE</span>
              <h3 className="text-lg font-mono font-bold text-neutral-100">00. Hidden Garage Space</h3>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-xs mx-auto">
                Beneath this personal study sits a discrete, virtual street racing environment where physics algorithms govern retro vehicle velocities.
              </p>
            </div>

            {/* Garage Door UI Button Clue */}
            <div 
              onMouseEnter={() => setGarageHovered(true)}
              onMouseLeave={() => setGarageHovered(false)}
              onClick={handleGarageClick}
              className="w-full relative py-8 px-4 rounded-lg bg-neutral-950 border border-neutral-800 hover:border-yellow-500/40 hover:bg-neutral-900/40 cursor-pointer shadow-inner transition-all flex flex-col items-center group overflow-hidden select-none"
            >
              {/* Background gradient lines to emulate garage roll-up shutter */}
              <div className="absolute inset-0 bg-linear-to-b from-neutral-900 via-neutral-950 to-neutral-950 flex flex-col justify-between opacity-80 pointer-events-none">
                <div className="h-0.5 w-full bg-neutral-900" />
                <div className="h-0.5 w-full bg-neutral-900" />
                <div className="h-0.5 w-full bg-neutral-900" />
                <div className="h-0.5 w-full bg-neutral-900" />
                <div className="h-0.5 w-full bg-neutral-900" />
                <div className="h-0.5 w-full bg-neutral-900" />
                <div className="h-0.5 w-full bg-neutral-900" />
              </div>

              {/* Shutter Lock handle */}
              <div className="w-14 h-4 bg-yellow-500/10 border border-yellow-500/30 rounded group-hover:bg-yellow-500/30 z-10 transition-colors flex items-center justify-center">
                <div className="w-8 h-1 bg-yellow-500/40 rounded-full" />
              </div>

              <div className="mt-4 text-xs font-mono tracking-wider text-neutral-500 group-hover:text-yellow-400 z-10 font-bold transition-all">
                {garageHovered ? "ACTIVATE HYPERPASS RACER" : "// DISCOVER THE GARAGE GATE"}
              </div>

              {garageHovered && (
                <div className="absolute bottom-2 flex items-center space-x-1 font-mono text-[9px] text-yellow-500 bg-neutral-950 px-2 rounded tracking-widest animate-pulse">
                  <Zap className="w-2.5 h-2.5" />
                  <span>ENGAGES RETRO STREETS PLAYER</span>
                </div>
              )}
            </div>

            <p className="text-[10px] text-neutral-500 font-mono leading-relaxed">
              No direct navigation highlights are shown. Hover and pull the handle down to load the Canvas Racing Game engine.
            </p>
          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="py-24 text-center text-neutral-700 font-mono text-xs max-w-4xl mx-auto border-t border-neutral-900 mt-20">
        <p>Welcome To Personal Site</p>
        <p className="text-[10px] text-neutral-800 mt-2">Active Level: 3.5 Racer. Save states configured inside browser localStorage.</p>
      </footer>
    </div>
  );
}
