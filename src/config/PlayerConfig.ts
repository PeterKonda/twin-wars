// ─── Per-player settings: controls, colors, spawn positions ───

import { COLORS, SCREEN } from "./GameConfig";

// Each action a player can perform
export interface ControlMapping {
  left: string;
  right: string;
  jump: string;
  shoot: string;
  shield: string;
  switchWeapon: string;
}

// Everything that's different between Player 1 and Player 2
export interface PlayerSettings {
  id: number;
  name: string;
  color: number;
  spawnX: number;
  spawnY: number;
  controls: ControlMapping;
  gamepadIndex: number; // 0 = first controller, 1 = second controller
}

// Player 1 — blue, spawns on the left, uses WASD + F/G/R
const player1: PlayerSettings = {
  id: 1,
  name: "Player 1",
  color: COLORS.PLAYER_1,
  spawnX: SCREEN.WIDTH * 0.25,      // 25% from the left
  spawnY: SCREEN.HEIGHT - 100,       // near the bottom
  controls: {
    left: "A",
    right: "D",
    jump: "W",
    shoot: "F",
    shield: "G",
    switchWeapon: "R",
  },
  gamepadIndex: 0,
};

// Player 2 — red, spawns on the right, uses Arrow Keys + K/L/I
const player2: PlayerSettings = {
  id: 2,
  name: "Player 2",
  color: COLORS.PLAYER_2,
  spawnX: SCREEN.WIDTH * 0.75,      // 75% from the left
  spawnY: SCREEN.HEIGHT - 100,
  controls: {
    left: "LEFT",
    right: "RIGHT",
    jump: "UP",
    shoot: "K",
    shield: "L",
    switchWeapon: "I",
  },
  gamepadIndex: 1,
};

// Export both as an array so we can loop over them easily
export const PLAYER_CONFIGS: PlayerSettings[] = [player1, player2];
