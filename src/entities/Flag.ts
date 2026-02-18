// ─── The victory flag at the top of the level ───
// First player to touch it wins the round.

import Phaser from "phaser";
import { COLORS } from "../config/GameConfig";

/**
 * Creates the flag texture: a pole with a triangular flag on top.
 */
export function createFlagTexture(scene: Phaser.Scene): void {
  const width = 24;
  const height = 40;

  const graphics = scene.add.graphics();

  // ─── Flag pole (vertical line) ───
  graphics.lineStyle(2, 0xaaaaaa, 1); // gray pole
  graphics.beginPath();
  graphics.moveTo(4, 0);
  graphics.lineTo(4, height);
  graphics.strokePath();

  // ─── Flag (filled triangle) ───
  graphics.fillStyle(COLORS.FLAG, 1);
  graphics.fillTriangle(
    4, 0,      // top-left (attached to pole)
    22, 8,     // right point
    4, 16      // bottom-left (attached to pole)
  );

  // ─── Outline the flag ───
  graphics.lineStyle(1, 0xcc9900, 1); // darker gold outline
  graphics.strokeTriangle(
    4, 0,
    22, 8,
    4, 16
  );

  graphics.generateTexture("flag", width, height);
  graphics.destroy();
}

/**
 * Creates and positions the flag sprite with a static physics body.
 */
export function createFlagSprite(
  scene: Phaser.Scene,
  x: number,
  y: number
): Phaser.Physics.Arcade.Sprite {
  const flag = scene.physics.add.sprite(x, y, "flag");
  const body = flag.body as Phaser.Physics.Arcade.Body;

  // The flag doesn't move — it just sits there waiting to be touched
  body.setAllowGravity(false);
  body.setImmovable(true);

  return flag;
}
