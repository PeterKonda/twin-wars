// ─── Draws a stick figure using Phaser's Graphics API ───
// The drawing is converted into a reusable texture via generateTexture().
// Arcade Physics needs Sprites (which need textures), so we can't use raw Graphics.

import Phaser from "phaser";
import { PLAYER } from "../config/GameConfig";

/**
 * Creates a texture of a stick figure with the given color.
 *
 * @param scene  - The Phaser scene that owns the texture
 * @param key    - Unique texture key (e.g. "stickfigure-blue")
 * @param color  - Fill/stroke color as a hex number (e.g. 0x3399ff)
 */
export function createStickFigureTexture(
  scene: Phaser.Scene,
  key: string,
  color: number
): void {
  const width = PLAYER.WIDTH;
  const height = PLAYER.HEIGHT;

  // Create a temporary Graphics object to draw on
  const graphics = scene.add.graphics();

  // Set the line style — scales with texture size
  const lineWidth = Math.max(2, Math.round(width / 16));
  graphics.lineStyle(lineWidth, color, 1);

  // ─── Measurements ───
  // All positions are relative to (0, 0) as the top-left of the texture
  // Proportions scale with the texture size so it looks right at any resolution
  const centerX = width / 2;                // horizontal center
  const headRadius = width * 0.19;          // circle radius for the head
  const headY = headRadius + 1;             // center of the head circle
  const neckY = headY + headRadius;         // bottom of the head
  const bodyTopY = neckY;                   // torso starts right below the head
  const bodyBottomY = height * 0.6;         // torso ends at 60% of total height
  const armY = bodyTopY + height * 0.08;    // arms attach a bit below the neck
  const armSpread = width * 0.31;           // how far arms extend sideways
  const legSpread = width * 0.25;           // how far legs extend sideways

  // ─── Head ───
  graphics.strokeCircle(centerX, headY, headRadius);

  // ─── Body (vertical line from neck to waist) ───
  graphics.beginPath();
  graphics.moveTo(centerX, bodyTopY);
  graphics.lineTo(centerX, bodyBottomY);
  graphics.strokePath();

  // ─── Arms (two lines from the upper body outward) ───
  // Left arm
  graphics.beginPath();
  graphics.moveTo(centerX, armY);
  const armLength = height * 0.14;
  graphics.lineTo(centerX - armSpread, armY + armLength);
  graphics.strokePath();

  // Right arm
  graphics.beginPath();
  graphics.moveTo(centerX, armY);
  graphics.lineTo(centerX + armSpread, armY + armLength);
  graphics.strokePath();

  // ─── Legs (two lines from waist downward) ───
  // Left leg
  graphics.beginPath();
  graphics.moveTo(centerX, bodyBottomY);
  graphics.lineTo(centerX - legSpread, height - 1);
  graphics.strokePath();

  // Right leg
  graphics.beginPath();
  graphics.moveTo(centerX, bodyBottomY);
  graphics.lineTo(centerX + legSpread, height - 1);
  graphics.strokePath();

  // ─── Convert the drawing into a texture ───
  graphics.generateTexture(key, width, height);

  // Clean up — the Graphics object is no longer needed
  graphics.destroy();
}
