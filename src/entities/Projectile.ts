// ─── A single projectile (arrow or bullet) ───
// Flies in one direction, ignores gravity, and auto-destroys after a timeout.

import Phaser from "phaser";
import { WEAPON } from "../config/GameConfig";

/** The two weapon types available in the game */
export type WeaponType = "bow" | "gun";

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  /** Which player fired this projectile (1 or 2) — used to prevent self-damage */
  ownerId: number;

  /** What type of weapon created this projectile */
  weaponType: WeaponType;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    textureKey: string,
    ownerId: number,
    weaponType: WeaponType,
    velocityX: number
  ) {
    super(scene, x, y, textureKey);

    this.ownerId = ownerId;
    this.weaponType = weaponType;

    // Add this sprite to the scene and enable physics
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Get the physics body and configure it
    const body = this.body as Phaser.Physics.Arcade.Body;

    // Projectiles fly straight — no gravity pulling them down
    body.setAllowGravity(false);

    // Set horizontal velocity (negative = left, positive = right)
    body.setVelocityX(velocityX);

    // Auto-destroy after the lifespan expires (prevents stray projectiles)
    scene.time.delayedCall(WEAPON.PROJECTILE_LIFESPAN, () => {
      this.destroy();
    });
  }

  /** How much damage this projectile deals on hit */
  getDamage(): number {
    if (this.weaponType === "bow") {
      return WEAPON.ARROW_DAMAGE;
    }
    return WEAPON.BULLET_DAMAGE;
  }
}
