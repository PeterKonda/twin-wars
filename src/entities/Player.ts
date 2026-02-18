// ─── The Player class: stick figure with physics, movement, shooting, and shield ───

import Phaser from "phaser";
import { PLAYER, WEAPON } from "../config/GameConfig";
import { PlayerSettings } from "../config/PlayerConfig";
import { InputManager } from "../systems/InputManager";
import { Shield } from "./Shield";
import { WeaponType } from "./Projectile";
import { applyScreenWrap } from "../utils/ScreenWrap";

export class Player extends Phaser.Physics.Arcade.Sprite {
  /** Player identifier (1 or 2) */
  playerId: number;

  /** Display name ("Player 1" or "Player 2") */
  playerName: string;

  /** The player's color (used for HUD and effects) */
  playerColor: number;

  /** Input handler for this player's controls */
  controls: InputManager;

  /** The shield system for this player */
  shield: Shield;

  /** Current health — starts at MAX_HEALTH */
  health: number;

  /** How many jumps remain before landing resets the counter */
  private jumpsRemaining: number = PLAYER.MAX_JUMPS;

  /** Which direction the player is facing (1 = right, -1 = left) */
  facingDirection: number = 1;

  /** Currently selected weapon */
  currentWeapon: WeaponType = "bow";

  /** Ammo counts for each weapon */
  ammo: { bow: number; gun: number };

  /** Whether the player is temporarily invincible (after being hit) */
  isInvincible: boolean = false;

  constructor(scene: Phaser.Scene, settings: PlayerSettings, textureKey: string) {
    // Call the Sprite constructor with position and texture
    super(scene, settings.spawnX, settings.spawnY, textureKey);

    // Store player-specific data
    this.playerId = settings.id;
    this.playerName = settings.name;
    this.playerColor = settings.color;
    this.health = PLAYER.MAX_HEALTH;

    // Initialize ammo from config
    this.ammo = {
      bow: WEAPON.ARROW_AMMO,
      gun: WEAPON.BULLET_AMMO,
    };

    // Add this sprite to the scene's display list and physics system
    scene.add.existing(this as Phaser.GameObjects.GameObject);
    scene.physics.add.existing(this as Phaser.GameObjects.GameObject);

    // Configure the physics body
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(false); // we handle wrapping manually
    body.setSize(PLAYER.WIDTH - 4, PLAYER.HEIGHT - 4); // slightly smaller hitbox
    body.setOffset(2, 4); // center the hitbox on the sprite

    // Create the input manager for this player's control scheme (keyboard + gamepad)
    this.controls = new InputManager(scene, settings.controls, settings.gamepadIndex);

    // Create the shield system
    this.shield = new Shield(scene, settings.color);

    // Default facing direction based on spawn position
    // Player 1 (left side) faces right, Player 2 (right side) faces left
    this.facingDirection = settings.id === 1 ? 1 : -1;
    if (this.facingDirection === -1) {
      this.setFlipX(true);
    }
  }

  /**
   * Called every frame by the scene's update() method.
   * Handles all player movement, jumping, and shield updates.
   */
  updatePlayer(): void {
    // Don't update if the player has been destroyed
    if (!this.body) {
      return;
    }

    // Refresh gamepad button states for "just pressed" detection
    this.controls.update();

    this.handleMovement();
    this.handleJumping();
    this.handleWeaponSwitch();

    // Update shield position to follow the player
    this.shield.update(this.x, this.y);

    // Apply horizontal screen wrapping
    applyScreenWrap(this as unknown as Phaser.Physics.Arcade.Sprite);
  }

  /** Handle left/right movement */
  private handleMovement(): void {
    if (this.controls.isLeftDown()) {
      this.setVelocityX(-PLAYER.SPEED);
      this.facingDirection = -1;
      this.setFlipX(true);
    } else if (this.controls.isRightDown()) {
      this.setVelocityX(PLAYER.SPEED);
      this.facingDirection = 1;
      this.setFlipX(false);
    } else {
      // No movement key held — stop horizontal movement
      this.setVelocityX(0);
    }
  }

  /** Handle jumping with double-jump support */
  private handleJumping(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;

    // Reset jump counter when touching the ground
    if (body.blocked.down || body.touching.down) {
      this.jumpsRemaining = PLAYER.MAX_JUMPS;
    }

    // Jump if the key was just pressed and we have jumps remaining
    if (this.controls.isJumpJustPressed() && this.jumpsRemaining > 0) {
      // Second jump reaches half the height of the first.
      // Height = v² / (2g), so for half height: v_new = v / √2 ≈ v × 0.707
      const isSecondJump = this.jumpsRemaining < PLAYER.MAX_JUMPS;
      const velocity = isSecondJump ? PLAYER.JUMP_VELOCITY / Math.SQRT2 : PLAYER.JUMP_VELOCITY;
      this.setVelocityY(velocity);
      this.jumpsRemaining--;
    }
  }

  /** Handle switching between bow and gun */
  private handleWeaponSwitch(): void {
    if (this.controls.isSwitchWeaponJustPressed()) {
      this.currentWeapon = this.currentWeapon === "bow" ? "gun" : "bow";
    }
  }

  /**
   * Apply damage to this player.
   * Returns true if the player is still alive, false if dead.
   */
  takeDamage(amount: number): boolean {
    // Can't take damage while invincible
    if (this.isInvincible) {
      return true;
    }

    this.health -= amount;

    // Brief invincibility after being hit (500ms)
    this.isInvincible = true;
    this.setTint(0xff0000); // flash red

    this.scene.time.delayedCall(500, () => {
      this.isInvincible = false;
      this.clearTint();
    });

    // Return whether the player is still alive
    return this.health > 0;
  }

  /** Is this player still alive? */
  isAlive(): boolean {
    return this.health > 0;
  }

  /** Reset the player to their spawn position with full health */
  respawn(spawnX: number, spawnY: number): void {
    this.setPosition(spawnX, spawnY);
    this.setVelocity(0, 0);
    this.health = PLAYER.MAX_HEALTH;
    this.isInvincible = false;
    this.clearTint();
    this.ammo = { bow: WEAPON.ARROW_AMMO, gun: WEAPON.BULLET_AMMO };
    this.jumpsRemaining = PLAYER.MAX_JUMPS;
  }

  /** Clean up shield graphics when the player is destroyed */
  destroy(fromScene?: boolean): void {
    this.shield.destroy();
    super.destroy(fromScene);
  }
}
