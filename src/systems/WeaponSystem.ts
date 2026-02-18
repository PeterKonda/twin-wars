// ─── Manages shooting, cooldowns, ammo, and projectile creation ───

import Phaser from "phaser";
import { WEAPON } from "../config/GameConfig";
import { Player } from "../entities/Player";
import { Projectile, WeaponType } from "../entities/Projectile";

/**
 * Creates the arrow and bullet textures procedurally.
 * Call this once during scene preload or create.
 */
export function createProjectileTextures(scene: Phaser.Scene): void {
  const graphics = scene.add.graphics();

  // ─── Arrow texture: a line with a triangle tip (1.5x size) ───
  graphics.clear();
  graphics.lineStyle(3, 0xffcc00, 1); // gold arrow shaft
  graphics.beginPath();
  graphics.moveTo(0, 6);
  graphics.lineTo(21, 6);
  graphics.strokePath();

  // Triangle arrowhead
  graphics.fillStyle(0xffcc00, 1);
  graphics.fillTriangle(21, 0, 30, 6, 21, 12);

  graphics.generateTexture("arrow", 30, 12);

  // ─── Bullet texture: a small filled circle ───
  graphics.clear();
  graphics.fillStyle(0xffffff, 1);
  graphics.fillCircle(4, 4, 4);

  graphics.generateTexture("bullet", 8, 8);

  graphics.destroy();
}

/**
 * The WeaponSystem handles all shooting logic for the game.
 * It tracks cooldowns, manages ammo, creates projectiles, and
 * provides the physics group for collision detection.
 */
export class WeaponSystem {
  private scene: Phaser.Scene;

  /** Physics group containing all active projectiles — used for collision checks */
  projectileGroup: Phaser.Physics.Arcade.Group;

  /** Tracks the last time each player fired (to enforce cooldowns) */
  private lastFireTime: Map<number, number> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Create a physics group for all projectiles
    // Using runChildUpdate: false because we handle cleanup via timers
    this.projectileGroup = scene.physics.add.group({
      runChildUpdate: false,
      allowGravity: false,
    });
  }

  /**
   * Attempt to fire a projectile for the given player.
   * Checks cooldown and ammo before creating the projectile.
   *
   * @returns The created Projectile, or null if the shot was blocked
   */
  tryShoot(player: Player): Projectile | null {
    const now = this.scene.time.now;
    const weaponType = player.currentWeapon;

    // ─── Check cooldown ───
    const cooldown = weaponType === "bow" ? WEAPON.ARROW_COOLDOWN : WEAPON.BULLET_COOLDOWN;
    const lastFired = this.lastFireTime.get(player.playerId) ?? 0;

    if (now - lastFired < cooldown) {
      return null; // Still on cooldown
    }

    // ─── Check ammo ───
    if (player.ammo[weaponType] <= 0) {
      return null; // Out of ammo
    }

    // ─── Fire! ───
    // Deduct ammo
    player.ammo[weaponType]--;

    // Record the fire time for cooldown tracking
    this.lastFireTime.set(player.playerId, now);

    // Calculate spawn position (offset in the direction the player is facing)
    const spawnOffset = 20;
    const spawnX = player.x + spawnOffset * player.facingDirection;
    const spawnY = player.y;

    // Determine projectile speed and texture
    const speed = weaponType === "bow" ? WEAPON.ARROW_SPEED : WEAPON.BULLET_SPEED;
    const velocityX = speed * player.facingDirection;
    const textureKey = weaponType === "bow" ? "arrow" : "bullet";

    // Create the projectile
    const projectile = new Projectile(
      this.scene,
      spawnX,
      spawnY,
      textureKey,
      player.playerId,
      weaponType,
      velocityX
    );

    // Flip the arrow sprite if shooting left
    if (player.facingDirection === -1) {
      projectile.setFlipX(true);
    }

    // Add to the physics group so collisions work
    // IMPORTANT: must set velocity AFTER adding to the group,
    // because .add() resets the body's velocity to zero
    this.projectileGroup.add(projectile);
    const body = projectile.body as Phaser.Physics.Arcade.Body;

    if (weaponType === "bow") {
      // Arrows launch at 36 degrees upward and arc down with gravity.
      const arrowAngle = 36 * (Math.PI / 180);
      const arrowVx = WEAPON.ARROW_SPEED * Math.cos(arrowAngle) * player.facingDirection;
      const arrowVy = -WEAPON.ARROW_SPEED * Math.sin(arrowAngle);
      body.setVelocity(arrowVx, arrowVy);
      body.setAllowGravity(true);
    } else {
      // Bullets fly straight — no gravity, horizontal only
      body.setVelocityX(velocityX);
    }

    return projectile;
  }

  /** Get all active projectiles (for shield deflection checks) */
  getActiveProjectiles(): Projectile[] {
    return this.projectileGroup.getChildren() as Projectile[];
  }

  /** Clean up when the scene ends */
  destroy(): void {
    this.projectileGroup.destroy(true);
  }
}
