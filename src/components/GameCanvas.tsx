/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { WorldGenerator } from '../lib/game/worldGen';
import { TILE_SIZE, TILE_CONFIG, Creature, CREATURE_CONFIG, CreatureType } from '../lib/game/constants';

interface GameCanvasProps {
  worldGen: WorldGenerator;
  playerPos: { x: number; y: number };
  creatures: Creature[];
}

export default function GameCanvas({ worldGen, playerPos, creatures }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', updateDimensions);
    updateDimensions();

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;

    // Calculate how many tiles fit in the viewport
    const viewportTilesX = Math.ceil(dimensions.width / TILE_SIZE) + 2;
    const viewportTilesY = Math.ceil(dimensions.height / TILE_SIZE) + 2;

    const startX = Math.floor(playerPos.x - viewportTilesX / 2);
    const endX = Math.ceil(playerPos.x + viewportTilesX / 2);
    const startY = Math.floor(playerPos.y - viewportTilesY / 2);
    const endY = Math.ceil(playerPos.y + viewportTilesY / 2);

    // Draw tiles
    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const type = worldGen.getTileType(x, y);
        const config = TILE_CONFIG[type];

        const screenX = centerX + (x - playerPos.x) * TILE_SIZE - TILE_SIZE / 2;
        const screenY = centerY + (y - playerPos.y) * TILE_SIZE - TILE_SIZE / 2;

        ctx.fillStyle = config.color;
        ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        
        // Grid lines (optional, very subtle)
        ctx.strokeStyle = 'rgba(0,0,0,0.05)';
        ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
      }
    }

    // Draw Player
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, TILE_SIZE / 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Player outline
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Direction indicator or basic eyes to show front
    ctx.fillStyle = '#000';
    ctx.fillRect(centerX + 2, centerY - 6, 2, 2);
    ctx.fillRect(centerX - 4, centerY - 6, 2, 2);

    // Draw Creatures
    creatures.forEach(c => {
      const config = CREATURE_CONFIG[c.type];
      const screenX = centerX + (c.x - playerPos.x) * TILE_SIZE - TILE_SIZE / 2;
      const screenY = centerY + (c.y - playerPos.y) * TILE_SIZE - TILE_SIZE / 2;

      // Only draw if on screen
      if (screenX > -TILE_SIZE && screenX < dimensions.width + TILE_SIZE && 
          screenY > -TILE_SIZE && screenY < dimensions.height + TILE_SIZE) {
        
        ctx.fillStyle = config.color;
        
        if (c.type === CreatureType.HERBIVORE) {
            // Draw a rounded body (deer/cow like)
            ctx.beginPath();
            ctx.ellipse(screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, TILE_SIZE / 2.5, TILE_SIZE / 3.5, 0, 0, Math.PI * 2);
            ctx.fill();
            // Head
            ctx.beginPath();
            ctx.arc(screenX + TILE_SIZE / 2 + 10, screenY + TILE_SIZE / 2 - 5, 8, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Draw a bulkier shape (rhino like)
            ctx.beginPath();
            ctx.roundRect(screenX + 4, screenY + 8, TILE_SIZE - 8, TILE_SIZE - 12, 4);
            ctx.fill();
            // Horn
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(screenX + TILE_SIZE - 4, screenY + 12);
            ctx.lineTo(screenX + TILE_SIZE + 4, screenY + 8);
            ctx.lineTo(screenX + TILE_SIZE - 4, screenY + 16);
            ctx.fill();
        }

        // Behavior indicator (very subtle glow if attacking/fleeing)
        if (c.behavior === 'ATTACK') {
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 2;
            ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        } else if (c.behavior === 'FLEE') {
            ctx.strokeStyle = 'blue';
            ctx.lineWidth = 1;
            ctx.strokeRect(screenX + 2, screenY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        }
      }
    });

  }, [dimensions, playerPos, worldGen, creatures]);

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className="fixed inset-0 touch-none"
      id="game-canvas"
    />
  );
}
