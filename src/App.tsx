/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useCallback } from 'react';
import { useGame } from './hooks/useGame';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';

export default function App() {
  const { 
    seed, 
    playerPos, 
    resources, 
    health, 
    energy, 
    creatures,
    movePlayer, 
    collectResource, 
    resetWorld, 
    worldGen 
  } = useGame();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch(e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        movePlayer(0, -1);
        break;
      case 's':
      case 'arrowdown':
        movePlayer(0, 1);
        break;
      case 'a':
      case 'arrowleft':
        movePlayer(-1, 0);
        break;
      case 'd':
      case 'arrowright':
        movePlayer(1, 0);
        break;
      case ' ':
      case 'e':
        collectResource();
        break;
    }
  }, [movePlayer, collectResource]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (health <= 0) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white p-6 gap-6">
        <h1 className="text-6xl font-black tracking-tighter uppercase italic">Game Over</h1>
        <p className="text-white/60 font-mono text-center max-w-md">
          Your journey in realm "{seed}" has ended. You ran out of energy and the wilderness claimed you.
        </p>
        <button 
          onClick={() => resetWorld(Math.random().toString(36).substring(7))}
          className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 active:scale-95 transition-all"
        >
          Begin Anew
        </button>
      </div>
    );
  }

  return (
    <main className="w-full h-screen bg-[#05070a] overflow-hidden font-mono relative">
      <GameCanvas worldGen={worldGen} playerPos={playerPos} creatures={creatures} />
      
      {/* Immersive Overlay Effects */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {/* Subtle Scanlines */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] z-20 bg-[length:100%_2px,3px_100%] pointer-events-none" />
        
        {/* CRT Flicker/Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,7,10,0.4)_100%)] z-20 pointer-events-none" />
        
        {/* Border Glow */}
        <div className="absolute inset-0 border-[20px] border-black/20 blur-xl pointer-events-none" />
      </div>

      <HUD 
        resources={resources} 
        health={health} 
        energy={energy} 
        seed={seed} 
        creaturesNearby={creatures.length}
        onReset={resetWorld}
        onCollect={collectResource}
      />
    </main>
  );
}

