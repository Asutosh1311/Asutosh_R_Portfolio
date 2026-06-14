/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Shield, Zap } from 'lucide-react';
import ProfessionalView from './components/ProfessionalView';
import PersonalProfileView from './components/PersonalProfileView';
import GameModeView from './components/GameModeView';
import { audio } from './utils/audio';

type ViewState = 'pro' | 'unlocking' | 'personal' | 'game';

export default function App() {
  const [viewState, setViewState] = useState<ViewState>('pro');
  const [typewriterLabel, setTypewriterLabel] = useState('');

  // Unlocking sequence type action
  useEffect(() => {
    if (viewState !== 'unlocking') return;

    // Start synthetic sound effects
    audio.playFanfare();
    
    // Animate custom text display terminal
    const txt = "ACCESS GRANTED. INITIALIZING PATHWAY MAPS...";
    let charIdx = 0;
    setTypewriterLabel('');

    const interval = setInterval(() => {
      if (charIdx < txt.length) {
        setTypewriterLabel(prev => prev + txt.charAt(charIdx));
        charIdx++;
      } else {
        clearInterval(interval);
      }
    }, 70);

    // Swap to personal profile mode after 3.8 seconds
    const timeout = setTimeout(() => {
      setViewState('personal');
    }, 3800);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [viewState]);

  const handleUnlockSecret = () => {
    setViewState('unlocking');
  };

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 selection:bg-teal-500 selection:text-slate-950 font-sans">
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: PROFESSIONAL DEFAULT PORTFOLIO */}
        {viewState === 'pro' && (
          <motion.div
            key="pro-view"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
          >
            <ProfessionalView onUnlockSecret={handleUnlockSecret} />
          </motion.div>
        )}

        {/* VIEW 2: TRANSITIONAL UNLOCK AREA */}
        {viewState === 'unlocking' && (
          <motion.div
            key="unlocking-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.7 } }}
            className="fixed inset-0 z-50 bg-neutral-950 flex flex-col items-center justify-center p-6 select-none overflow-hidden"
          >
            {/* Ambient streetlights cone pool */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-yellow-500/10 rounded-full blur-[80px]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[100vh] bg-gradient-to-b from-yellow-500/5 to-transparent blur-md pointer-events-none" />

            <div className="relative text-center space-y-6 max-w-sm">
              {/* Spinning technical locks indicator */}
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border border-yellow-500/20 animate-ping" />
                <div className="absolute inset-2 rounded-full border border-dashed border-yellow-500/40 animate-spin" style={{ animationDuration: '8s' }} />
                <div className="absolute inset-4 rounded-full bg-neutral-900 border border-yellow-500/30 flex items-center justify-center text-yellow-500">
                  <Terminal className="w-6 h-6 animate-pulse" />
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-[10px] text-yellow-500/60 tracking-widest block uppercase font-bold animate-pulse">
                  [ SYSTEM OVERRIDE ACTIVE ]
                </span>
                
                {/* Simulated mechanical translation output marquee */}
                <div className="h-6 flex items-center justify-center">
                  <p className="font-mono text-sm text-neutral-300 tracking-wider">
                    {typewriterLabel}
                  </p>
                </div>
              </div>

              {/* Fog ambience indicator */}
              <div className="font-mono text-[9px] text-neutral-600 block pt-4">
                SYS_PORT: SECURE 3000 • CONNECTING RADIAL AMBIENCE
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: SECRET INNER PERSONAL PORTFOLIO PROFILE */}
        {viewState === 'personal' && (
          <motion.div
            key="personal-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.6 } }}
          >
            <PersonalProfileView 
              onBackToProfessional={() => setViewState('pro')}
              onEnterGameMode={() => setViewState('game')}
            />
          </motion.div>
        )}

        {/* VIEW 4: BROWSER ARCADE RACER GAME */}
        {viewState === 'game' && (
          <motion.div
            key="game-view"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.5 } }}
          >
            <GameModeView 
              onBackToPersonal={() => setViewState('personal')}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
