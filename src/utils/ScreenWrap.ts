// ─── Horizontal screen wrapping ───
// If a player walks off the left edge, they appear on the right (and vice versa).

import Phaser from "phaser";
import { SCREEN } from "../config/GameConfig";

/**
 * Wraps a sprite's X position so it stays on screen.
 * Uses half-width padding so the sprite fully disappears before reappearing.
 *
 * Call this every frame in the scene's update() method.
 */
export function applyScreenWrap(sprite: Phaser.Physics.Arcade.Sprite): void {
  const halfWidth = sprite.displayWidth / 2;

  const wrapWidth = SCREEN.WIDTH + halfWidth * 2;

  // Walked off the right edge? Teleport to the left edge, preserving overflow.
  if (sprite.x > SCREEN.WIDTH + halfWidth) {
    sprite.x -= wrapWidth;
  }

  // Walked off the left edge? Teleport to the right edge, preserving overflow.
  if (sprite.x < -halfWidth) {
    sprite.x += wrapWidth;
  }
}
