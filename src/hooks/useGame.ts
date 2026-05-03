/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { WorldGenerator } from '../lib/game/worldGen';
import { INITIAL_RESOURCES, TileType, TILE_CONFIG, Creature, CreatureType, CREATURE_CONFIG } from '../lib/game/constants';

export function useGame(initialSeed: string = 'aethelgard') {
  const [seed, setSeed] = useState(initialSeed);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [resources, setResources] = useState(INITIAL_RESOURCES);
  const [worldGen, setWorldGen] = useState(new WorldGenerator(initialSeed));
  const [health, setHealth] = useState(100);
  const [energy, setEnergy] = useState(100);
  const [creatures, setCreatures] = useState<Creature[]>([]);

  const worldGenRef = useRef(worldGen);
  worldGenRef.current = worldGen;
  const playerPosRef = useRef(playerPos);
  playerPosRef.current = playerPos;

  const resetWorld = useCallback((newSeed: string) => {
    setSeed(newSeed);
    const newGen = new WorldGenerator(newSeed);
    setWorldGen(newGen);
    worldGenRef.current = newGen;
    setPlayerPos({ x: 0, y: 0 });
    setResources(INITIAL_RESOURCES);
    setHealth(100);
    setEnergy(100);
    setCreatures([]);
  }, []);

  const movePlayer = useCallback((dx: number, dy: number) => {
    setPlayerPos(current => {
      const nextX = current.x + dx;
      const nextY = current.y + dy;
      
      const tileType = worldGenRef.current.getTileType(nextX, nextY);
      const tileInfo = TILE_CONFIG[tileType];

      if (tileInfo.isWalkable) {
        // Drain energy on move
        setEnergy(e => Math.max(0, e - 0.5));
        return { x: nextX, y: nextY };
      }
      return current;
    });
  }, []);

  const collectResource = useCallback(() => {
    const tileType = worldGenRef.current.getTileType(playerPos.x, playerPos.y);
    const tileInfo = TILE_CONFIG[tileType];

    if (tileInfo.resource && energy >= 10) {
      setResources(prev => ({
        ...prev,
        [tileInfo.resource!]: prev[tileInfo.resource as keyof typeof prev] + 1
      }));
      setEnergy(e => Math.max(0, e - 10));
      return true;
    }
    return false;
  }, [playerPos, energy]);

  // Regenerate energy over time and handle energy death
  useEffect(() => {
    const timer = setInterval(() => {
      setEnergy(e => Math.min(100, e + 1));
      
      setEnergy(currentEnergy => {
          if (currentEnergy <= 0) {
              setHealth(h => Math.max(0, h - 1));
          }
          return currentEnergy;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Creature AI and Spawning
  useEffect(() => {
    const aiTimer = setInterval(() => {
      setCreatures(prev => {
        // 1. Spawning
        const spawnRadius = 15;
        const maxCreatures = 8;
        let nextCreatures = [...prev];

        // Clean up far creatures
        nextCreatures = nextCreatures.filter(c => {
          const dist = Math.sqrt(Math.pow(c.x - playerPosRef.current.x, 2) + Math.pow(c.y - playerPosRef.current.y, 2));
          return dist < 30; // Despawn distance
        });

        if (nextCreatures.length < maxCreatures && Math.random() < 0.1) {
          const angle = Math.random() * Math.PI * 2;
          const spawnX = Math.round(playerPosRef.current.x + Math.cos(angle) * spawnRadius);
          const spawnY = Math.round(playerPosRef.current.y + Math.sin(angle) * spawnRadius);
          
          const tile = worldGenRef.current.getTileType(spawnX, spawnY);
          if (TILE_CONFIG[tile].isWalkable) {
            const type = Math.random() > 0.3 ? CreatureType.HERBIVORE : CreatureType.PREDATOR;
            nextCreatures.push({
              id: Math.random().toString(36).substring(7),
              type,
              x: spawnX,
              y: spawnY,
              health: 100,
              lastMove: Date.now(),
              behavior: 'WANDER'
            });
          }
        }

        // 2. AI Logic
        return nextCreatures.map(c => {
          const distToPlayer = Math.sqrt(Math.pow(c.x - playerPosRef.current.x, 2) + Math.pow(c.y - playerPosRef.current.y, 2));
          const config = CREATURE_CONFIG[c.type];
          let { x, y, behavior } = c;

          if (c.type === CreatureType.HERBIVORE) {
            if (distToPlayer < config.detectionRange) {
              behavior = 'FLEE';
              // Move away from player
              const dx = x - playerPosRef.current.x;
              const dy = y - playerPosRef.current.y;
              const mag = Math.sqrt(dx*dx + dy*dy);
              const stepX = x + (dx/mag) * config.speed;
              const stepY = y + (dy/mag) * config.speed;
              if (TILE_CONFIG[worldGenRef.current.getTileType(Math.round(stepX), Math.round(stepY))].isWalkable) {
                x = stepX; y = stepY;
              }
            } else {
              behavior = 'WANDER';
              if (Math.random() < 0.05) {
                const stepX = x + (Math.random() - 0.5) * 2 * config.speed;
                const stepY = y + (Math.random() - 0.5) * 2 * config.speed;
                if (TILE_CONFIG[worldGenRef.current.getTileType(Math.round(stepX), Math.round(stepY))].isWalkable) {
                   x = stepX; y = stepY;
                }
              }
            }
          } else if (c.type === CreatureType.PREDATOR) {
            if (distToPlayer < config.detectionRange) {
                if (distToPlayer < 1.2) {
                    behavior = 'ATTACK';
                    // Damaging player
                    setHealth(h => Math.max(0, h - 0.5));
                } else {
                    behavior = 'OBSERVE';
                }
              // Move towards player
              const dx = playerPosRef.current.x - x;
              const dy = playerPosRef.current.y - y;
              const mag = Math.sqrt(dx*dx + dy*dy);
              const stepX = x + (dx/mag) * config.speed;
              const stepY = y + (dy/mag) * config.speed;
              if (TILE_CONFIG[worldGenRef.current.getTileType(Math.round(stepX), Math.round(stepY))].isWalkable) {
                x = stepX; y = stepY;
              }
            } else {
              behavior = 'WANDER';
              if (Math.random() < 0.03) {
                 const stepX = x + (Math.random() - 0.5) * 2 * config.speed;
                 const stepY = y + (Math.random() - 0.5) * 2 * config.speed;
                 if (TILE_CONFIG[worldGenRef.current.getTileType(Math.round(stepX), Math.round(stepY))].isWalkable) {
                   x = stepX; y = stepY;
                 }
              }
            }
          }

          return { ...c, x, y, behavior };
        });
      });
    }, 100);
    return () => clearInterval(aiTimer);
  }, []);

  return {
    seed,
    playerPos,
    resources,
    health,
    energy,
    creatures,
    movePlayer,
    collectResource,
    resetWorld,
    worldGen,
  };
}
