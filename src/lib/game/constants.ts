/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const TILE_SIZE = 32;
export const CHUNK_SIZE = 16; // 16x16 tiles per chunk

export enum TileType {
  DEEP_WATER = 'DEEP_WATER',
  WATER = 'WATER',
  SAND = 'SAND',
  GRASS = 'GRASS',
  FOREST = 'FOREST',
  MOUNTAIN = 'MOUNTAIN',
  SNOW = 'SNOW',
}

export enum CreatureType {
  HERBIVORE = 'HERBIVORE',
  PREDATOR = 'PREDATOR',
}

export interface Creature {
  id: string;
  type: CreatureType;
  x: number;
  y: number;
  health: number;
  lastMove: number;
  behavior: 'WANDER' | 'FLEE' | 'OBSERVE' | 'ATTACK';
}

export const CREATURE_CONFIG: Record<CreatureType, { color: string, speed: number, detectionRange: number }> = {
  [CreatureType.HERBIVORE]: { color: '#fbbf24', speed: 0.1, detectionRange: 5 },
  [CreatureType.PREDATOR]: { color: '#ef4444', speed: 0.15, detectionRange: 8 },
};

export interface TileData {
  type: TileType;
  color: string;
  isWalkable: boolean;
  resource?: string;
  resourceInitialAmount?: number;
}

export const TILE_CONFIG: Record<TileType, TileData> = {
  [TileType.DEEP_WATER]: { type: TileType.DEEP_WATER, color: '#1a365d', isWalkable: false },
  [TileType.WATER]: { type: TileType.WATER, color: '#2b6cb0', isWalkable: false },
  [TileType.SAND]: { type: TileType.SAND, color: '#f6e05e', isWalkable: true },
  [TileType.GRASS]: { type: TileType.GRASS, color: '#68d391', isWalkable: true },
  [TileType.FOREST]: { type: TileType.FOREST, color: '#2f855a', isWalkable: true, resource: 'wood', resourceInitialAmount: 5 },
  [TileType.MOUNTAIN]: { type: TileType.MOUNTAIN, color: '#718096', isWalkable: true, resource: 'stone', resourceInitialAmount: 10 },
  [TileType.SNOW]: { type: TileType.SNOW, color: '#edf2f7', isWalkable: true, resource: 'iron', resourceInitialAmount: 3 },
};

export const INITIAL_RESOURCES = {
  wood: 0,
  stone: 0,
  iron: 0,
  food: 5,
};
