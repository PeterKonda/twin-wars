// ─── Timed deflection shield drawn with Graphics ───
// Activates for a short duration, then goes on cooldown.
// Uses distance-based detection (not physics overlap) because
// Graphics objects don't have physics bodies.

import Phaser from "phaser";
import { SHIELD, COLORS } from "../config/GameConfig";
import { Projectile } from "./Projectile";

export class Shield {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;

  /** Is the shield currently blocking projectiles? */
  isActive: boolean = false;

  /** Is the shield on cooldown (can't be activated)? */
  isOnCooldown: boolean = false;

  /** Timestamp when the shield was activated — used to track duration */
  private activatedAt: number = 0;

  /** Timestamp when cooldown started */
  private cooldownStartedAt: number = 0;

  /** The player's color, used for the shield glow */
  private color: number;

  constructor(scene: Phaser.Scene, color: number) {
    this.scene = scene;
    this.color = color;

    // Create a Graphics object that we'll draw the shield circle on
    this.graphics = scene.add.graphics();

    // Start hidden — shield only shows when activated
    this.graphics.setVisible(false);
  }

  /**
   * Try to activate the shield. Only works if not already active and not on cooldown.
   * Returns true if the shield was successfully activated.
   */
  activate(): boolean {
    if (this.isActive || this.isOnCooldown) {
      return false;
    }

    this.isActive = true;
    this.activatedAt = this.scene.time.now;
    this.graphics.setVisible(true);

    return true;
  }

  /**
   * Called every frame. Handles drawing, timing, and cooldown.
   *
   * @param centerX - The player's current X position
   * @param centerY - The player's current Y position
   */
  update(centerX: number, centerY: number): void {
    const now = this.scene.time.now;

    // ─── Handle active shield ───
    if (this.isActive) {
      const elapsed = now - this.activatedAt;

      // Check if the shield duration has expired
      if (elapsed >= SHIELD.DURATION) {
        this.deactivate();
        return;
      }

      // Draw the shield circle at the player's position
      this.graphics.clear();

      // Pulsing effect: the alpha oscillates using a sine wave
      const pulse = 0.3 + 0.2 * Math.sin(elapsed * 0.01);

      // Translucent fill
      this.graphics.fillStyle(this.color, pulse);
      this.graphics.fillCircle(centerX, centerY, SHIELD.RADIUS);

      // Solid outline
      this.graphics.lineStyle(2, this.color, 0.8);
      this.graphics.strokeCircle(centerX, centerY, SHIELD.RADIUS);
    }

    // ─── Handle cooldown ───
    if (this.isOnCooldown) {
      const cooldownElapsed = now - this.cooldownStartedAt;
      if (cooldownElapsed >= SHIELD.COOLDOWN) {
        this.isOnCooldown = false;
      }
    }
  }

  /**
   * Check if a projectile is close enough to be deflected.
   * If so, reverse the projectile's direction and change its owner.
   */
  tryDeflect(projectile: Projectile, shieldCenterX: number, shieldCenterY: number): boolean {
    if (!this.isActive) {
      return false;
    }

    // Calculate the distance between the projectile and the shield center
    const distance = Phaser.Math.Distance.Between(
      projectile.x,
      projectile.y,
      shieldCenterX,
      shieldCenterY
    );

    // Is the projectile within the shield radius?
    if (distance <= SHIELD.RADIUS) {
      // Reverse the projectile's horizontal velocity
      const body = projectile.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(-body.velocity.x);

      // Flip the sprite to match the new direction
      projectile.setFlipX(!projectile.flipX);

      // IMPORTANT: Change ownership so the deflected projectile can hit the original shooter
      // If Player 1 shot it, it now belongs to Player 2 (and vice versa)
      projectile.ownerId = projectile.ownerId === 1 ? 2 : 1;

      return true;
    }

    return false;
  }

  /** Deactivate the shield and start the cooldown timer */
  private deactivate(): void {
    this.isActive = false;
    this.isOnCooldown = true;
    this.cooldownStartedAt = this.scene.time.now;
    this.graphics.setVisible(false);
    this.graphics.clear();
  }

  /** Returns how much cooldown time remains (0 if ready) */
  getCooldownRemaining(): number {
    if (!this.isOnCooldown) {
      return 0;
    }
    const elapsed = this.scene.time.now - this.cooldownStartedAt;
    return Math.max(0, SHIELD.COOLDOWN - elapsed);
  }

  /** Clean up the Graphics object when the shield is no longer needed */
  destroy(): void {
    this.graphics.destroy();
  }
}
