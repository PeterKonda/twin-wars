// ─── Entry point: creates the Phaser game instance ───

import Phaser from "phaser";
import { SCREEN, PHYSICS } from "./config/GameConfig";
import { MenuScene } from "./scenes/MenuScene";
import { GameScene } from "./scenes/GameScene";
import { VictoryScene } from "./scenes/VictoryScene";

// The Phaser game configuration object
const config: Phaser.Types.Core.GameConfig = {
  // Use WebGL for rendering (falls back to Canvas automatically)
  type: Phaser.AUTO,

  // Append the canvas to the #game div in index.html
  parent: "game",

  // Screen dimensions
  width: SCREEN.WIDTH,
  height: SCREEN.HEIGHT,

  // Arcade Physics — simple and fast, perfect for a platformer
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: PHYSICS.GRAVITY_Y },
      debug: PHYSICS.DEBUG,
    },
  },

  // All three scenes in the game
  // The first scene in the array is started automatically
  scene: [MenuScene, GameScene, VictoryScene],

  // Enable gamepad support (Xbox controllers, etc.)
  input: {
    gamepad: true,
  },

  // Rendering settings
  backgroundColor: "#87CEEB",
  pixelArt: false,
  roundPixels: true,
};

// Create the game — this kicks everything off!
const game = new Phaser.Game(config);
