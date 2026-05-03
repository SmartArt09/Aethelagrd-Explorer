/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createNoise2D } from 'simplex-noise';
import seedrandom from 'seedrandom';
import { TileType, CHUNK_SIZE } from './constants';

export class WorldGenerator {
  private noise2D: (x: number, y: number) => number;
  private moisture2D: (x: number, y: number) => number;
  private seed: string;

  constructor(seed: string) {
    this.seed = seed;
    const rng = seedrandom(seed);
    const mRng = seedrandom(seed + 'moisture');
    this.noise2D = createNoise2D(rng);
    this.moisture2D = createNoise2D(mRng);
  }

  public getTileType(x: number, y: number): TileType {
    // Basic elevation noise
    const scale = 0.05;
    const elevation = (
      this.noise2D(x * scale, y * scale) * 1.0 +
      this.noise2D(x * scale * 2, y * scale * 2) * 0.5 +
      this.noise2D(x * scale * 4, y * scale * 4) * 0.25
    ) / 1.75;

    // Moisture noise
    const mScale = 0.03;
    const moisture = (
      this.moisture2D(x * mScale, y * mScale) * 1.0 +
      this.moisture2D(x * mScale * 2, y * mScale * 2) * 0.5
    ) / 1.5;

    if (elevation < -0.4) return TileType.DEEP_WATER;
    if (elevation < -0.2) return TileType.WATER;
    if (elevation < -0.1) return TileType.SAND;
    
    if (elevation > 0.6) {
        if (moisture > 0.2) return TileType.SNOW;
        return TileType.MOUNTAIN;
    }

    if (elevation > 0.1 && moisture > 0.3) {
        return TileType.FOREST;
    }

    return TileType.GRASS;
  }

  public getChunkKey(chunkX: number, chunkY: number): string {
    return `${chunkX},${chunkY}`;
  }

  public getChunk(chunkX: number, chunkY: number) {
    const tiles = [];
    for (let y = 0; y < CHUNK_SIZE; y++) {
      for (let x = 0; x < CHUNK_SIZE; x++) {
        const worldX = chunkX * CHUNK_SIZE + x;
        const worldY = chunkY * CHUNK_SIZE + y;
        tiles.push(this.getTileType(worldX, worldY));
      }
    }
    return tiles;
  }
}
