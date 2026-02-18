// ─── The main gameplay scene: orchestrates players, weapons, platforms, and victory ───

import Phaser from "phaser";
import { SCREEN, COLORS, PLAYER, WEAPON, SHIELD } from "../config/GameConfig";
import { PLAYER_CONFIGS } from "../config/PlayerConfig";
import { Player } from "../entities/Player";
import { Projectile } from "../entities/Projectile";
import { createFlagTexture, createFlagSprite } from "../entities/Flag";
import { createStickFigureTexture } from "../utils/StickFigure";
import { applyScreenWrap } from "../utils/ScreenWrap";
import { createProjectileTextures, WeaponSystem } from "../systems/WeaponSystem";
import { createPlatformTextures, PlatformManager } from "../systems/PlatformManager";

export class GameScene extends Phaser.Scene {
  // ─── Game objects ───
  private player1: Player;
  private player2: Player;
  private flag: Phaser.Physics.Arcade.Sprite;

  // ─── Systems ───
  private platformManager: PlatformManager;
  private weaponSystem: WeaponSystem;

  // ─── HUD elements ───
  private p1HealthBar: Phaser.GameObjects.Graphics;
  private p2HealthBar: Phaser.GameObjects.Graphics;
  private p1AmmoText: Phaser.GameObjects.Text;
  private p2AmmoText: Phaser.GameObjects.Text;
  private p1ShieldText: Phaser.GameObjects.Text;
  private p2ShieldText: Phaser.GameObjects.Text;
  private p1WeaponText: Phaser.GameObjects.Text;
  private p2WeaponText: Phaser.GameObjects.Text;

  /** Prevents multiple victory triggers */
  private gameOver: boolean = false;

  constructor() {
    super({ key: "GameScene" });
  }

  // ────────────────────────────────────────────────────
  // CREATE — runs once when the scene starts
  // ────────────────────────────────────────────────────
  create(): void {
    this.gameOver = false;

    // ─── Sky background ───
    this.cameras.main.setBackgroundColor(COLORS.SKY);

    // ─── Generate all textures (only if they don't exist yet) ───
    if (!this.textures.exists("stickfigure-1")) {
      createStickFigureTexture(this, "stickfigure-1", COLORS.PLAYER_1);
      createStickFigureTexture(this, "stickfigure-2", COLORS.PLAYER_2);
      createProjectileTextures(this);
      createPlatformTextures(this);
      createFlagTexture(this);
    }

    // ─── Build the level ───
    this.platformManager = new PlatformManager(this);

    // ─── Create the flag — it sits on top of the moving flag platform ───
    const fp = this.platformManager.flagPlatform;
    this.flag = createFlagSprite(this, fp.x, fp.y - 28);

    // ─── Create players ───
    this.player1 = new Player(this, PLAYER_CONFIGS[0], "stickfigure-1");
    this.player2 = new Player(this, PLAYER_CONFIGS[1], "stickfigure-2");

    // ─── Create weapon system ───
    this.weaponSystem = new WeaponSystem(this);

    // ─── Set up collisions ───
    this.setupCollisions();

    // ─── Create HUD ───
    this.createHUD();
  }

  // ────────────────────────────────────────────────────
  // COLLISIONS
  // ────────────────────────────────────────────────────
  private setupCollisions(): void {
    const { staticPlatforms, movingPlatforms } = this.platformManager;

    // Players collide with platforms (so they can stand on them)
    // Cast to Sprite to satisfy Phaser's type system (our Player extends Sprite
    // but has a 'controls' property that confuses the type checker)
    const p1 = this.player1 as unknown as Phaser.Physics.Arcade.Sprite;
    const p2 = this.player2 as unknown as Phaser.Physics.Arcade.Sprite;

    this.physics.add.collider(p1, staticPlatforms);
    this.physics.add.collider(p1, movingPlatforms);
    this.physics.add.collider(p2, staticPlatforms);
    this.physics.add.collider(p2, movingPlatforms);

    // Projectiles are destroyed when they hit platforms
    this.physics.add.collider(
      this.weaponSystem.projectileGroup,
      staticPlatforms,
      (_projectile) => {
        (_projectile as Projectile).destroy();
      },
      undefined,
      this
    );
    this.physics.add.collider(
      this.weaponSystem.projectileGroup,
      movingPlatforms,
      (_projectile) => {
        (_projectile as Projectile).destroy();
      },
      undefined,
      this
    );

    // Projectile-player collisions are checked manually in update()
    // because dynamically-added group members don't always register
    // with physics.add.overlap reliably.

    // Flag overlap — touching the flag wins the game
    this.physics.add.overlap(
      p1,
      this.flag,
      () => this.triggerVictory(this.player1),
      undefined,
      this
    );
    this.physics.add.overlap(
      p2,
      this.flag,
      () => this.triggerVictory(this.player2),
      undefined,
      this
    );
  }

  /**
   * Manually checks if a projectile overlaps a player using bounding box math.
   * Returns true if a hit was detected (and the projectile was destroyed).
   */
  private checkHit(projectile: Projectile, player: Player): boolean {
    // Simple bounding-box overlap check
    const halfPW = PLAYER.WIDTH / 2;
    const halfPH = PLAYER.HEIGHT / 2;
    const halfProjW = projectile.displayWidth / 2;
    const halfProjH = projectile.displayHeight / 2;

    const overlapX = Math.abs(projectile.x - player.x) < halfPW + halfProjW;
    const overlapY = Math.abs(projectile.y - player.y) < halfPH + halfProjH;

    if (overlapX && overlapY) {
      // Shield is active — block the hit, destroy the projectile, no damage
      if (player.shield.isActive) {
        projectile.destroy();
        return true;
      }

      // Apply damage
      const damage = projectile.getDamage();
      const stillAlive = player.takeDamage(damage);

      // Push the player in the projectile's travel direction
      // Arrows push by one full player width, bullets push by half
      const pushDirection = (projectile.body as Phaser.Physics.Arcade.Body).velocity.x > 0 ? 1 : -1;
      const pushAmount = projectile.weaponType === "bow" ? PLAYER.WIDTH : PLAYER.WIDTH * 0.5;
      player.x += pushDirection * pushAmount;

      // Wrap immediately so the player doesn't vanish off-screen
      applyScreenWrap(player as unknown as Phaser.Physics.Arcade.Sprite);

      // Destroy the projectile on hit
      projectile.destroy();

      // If the player died, the other player wins
      if (!stillAlive) {
        const winner = player.playerId === 1 ? this.player2 : this.player1;
        this.triggerVictory(winner);
      }

      return true;
    }

    return false;
  }

  // ────────────────────────────────────────────────────
  // HUD (Heads-Up Display)
  // ────────────────────────────────────────────────────
  private createHUD(): void {
    const hudStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontSize: "12px",
      color: "#222",
      fontFamily: "monospace",
    };

    // ─── Player 1 HUD (top-left) ───
    this.add.text(10, 8, "P1", {
      fontSize: "14px",
      color: "#3399ff",
      fontFamily: "monospace",
      fontStyle: "bold",
    });

    this.p1HealthBar = this.add.graphics();
    this.p1AmmoText = this.add.text(10, 36, "", hudStyle);
    this.p1WeaponText = this.add.text(10, 50, "", hudStyle);
    this.p1ShieldText = this.add.text(10, 64, "", hudStyle);

    // ─── Player 2 HUD (top-right) ───
    this.add.text(SCREEN.WIDTH - 30, 8, "P2", {
      fontSize: "14px",
      color: "#ff3333",
      fontFamily: "monospace",
      fontStyle: "bold",
    });

    this.p2HealthBar = this.add.graphics();
    this.p2AmmoText = this.add.text(SCREEN.WIDTH - 130, 36, "", hudStyle);
    this.p2WeaponText = this.add.text(SCREEN.WIDTH - 130, 50, "", hudStyle);
    this.p2ShieldText = this.add.text(SCREEN.WIDTH - 130, 64, "", hudStyle);
  }

  /** Redraws the health bar for a player */
  private drawHealthBar(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    health: number,
    maxHealth: number
  ): void {
    const barWidth = 80;
    const barHeight = 10;

    graphics.clear();

    // Background (dark gray)
    graphics.fillStyle(0x333333, 1);
    graphics.fillRect(x, y, barWidth, barHeight);

    // Health fill (green to red based on health)
    const healthPercent = health / maxHealth;
    const fillColor = healthPercent > 0.5 ? 0x00ff00 : healthPercent > 0.25 ? 0xffaa00 : 0xff0000;
    graphics.fillStyle(fillColor, 1);
    graphics.fillRect(x, y, barWidth * healthPercent, barHeight);

    // Border
    graphics.lineStyle(1, 0x000000, 0.5);
    graphics.strokeRect(x, y, barWidth, barHeight);
  }

  /** Updates all HUD elements */
  private updateHUD(): void {
    // ─── Player 1 ───
    this.drawHealthBar(this.p1HealthBar, 30, 10, this.player1.health, PLAYER.MAX_HEALTH);

    const p1Weapon = this.player1.currentWeapon === "bow" ? "Bow" : "Gun";
    const p1Ammo = this.player1.ammo[this.player1.currentWeapon];
    this.p1AmmoText.setText(`Ammo: ${p1Ammo}`);
    this.p1WeaponText.setText(`Weapon: ${p1Weapon}`);

    const p1ShieldCd = this.player1.shield.getCooldownRemaining();
    if (this.player1.shield.isActive) {
      this.p1ShieldText.setText("Shield: ACTIVE");
    } else if (p1ShieldCd > 0) {
      this.p1ShieldText.setText(`Shield: ${(p1ShieldCd / 1000).toFixed(1)}s`);
    } else {
      this.p1ShieldText.setText("Shield: Ready");
    }

    // ─── Player 2 ───
    this.drawHealthBar(this.p2HealthBar, SCREEN.WIDTH - 110, 10, this.player2.health, PLAYER.MAX_HEALTH);

    const p2Weapon = this.player2.currentWeapon === "bow" ? "Bow" : "Gun";
    const p2Ammo = this.player2.ammo[this.player2.currentWeapon];
    this.p2AmmoText.setText(`Ammo: ${p2Ammo}`);
    this.p2WeaponText.setText(`Weapon: ${p2Weapon}`);

    const p2ShieldCd = this.player2.shield.getCooldownRemaining();
    if (this.player2.shield.isActive) {
      this.p2ShieldText.setText("Shield: ACTIVE");
    } else if (p2ShieldCd > 0) {
      this.p2ShieldText.setText(`Shield: ${(p2ShieldCd / 1000).toFixed(1)}s`);
    } else {
      this.p2ShieldText.setText("Shield: Ready");
    }
  }

  // ────────────────────────────────────────────────────
  // VICTORY
  // ────────────────────────────────────────────────────
  private triggerVictory(winner: Player): void {
    if (this.gameOver) {
      return;
    }
    this.gameOver = true;

    // Convert the hex color to a CSS color string for the victory scene
    const colorString = winner.playerId === 1 ? "#3399ff" : "#ff3333";

    // Switch to the victory scene, passing the winner's info
    this.scene.start("VictoryScene", {
      winnerName: winner.playerName,
      winnerColor: colorString,
    });
  }

  // ────────────────────────────────────────────────────
  // UPDATE — runs every frame (~60 times per second)
  // ────────────────────────────────────────────────────
  update(): void {
    if (this.gameOver) {
      return;
    }

    // ─── Flag follows the moving platform ───
    const fp = this.platformManager.flagPlatform;
    this.flag.setPosition(fp.x, fp.y - 28);

    // ─── Update players (movement, jumping, shield) ───
    this.player1.updatePlayer();
    this.player2.updatePlayer();

    // ─── Handle shooting ───
    if (this.player1.controls.isShootJustPressed()) {
      this.weaponSystem.tryShoot(this.player1);
    }
    if (this.player2.controls.isShootJustPressed()) {
      this.weaponSystem.tryShoot(this.player2);
    }

    // ─── Handle shield activation ───
    if (this.player1.controls.isShieldJustPressed()) {
      this.player1.shield.activate();
    }
    if (this.player2.controls.isShieldJustPressed()) {
      this.player2.shield.activate();
    }

    // ─── Check projectile-player hits and shield deflections ───
    const projectiles = this.weaponSystem.getActiveProjectiles();
    for (const projectile of projectiles) {
      // Skip destroyed projectiles (they might linger in the array briefly)
      if (!projectile.active) {
        continue;
      }

      // Try to deflect with Player 1's shield
      this.player1.shield.tryDeflect(projectile, this.player1.x, this.player1.y);

      // Try to deflect with Player 2's shield
      this.player2.shield.tryDeflect(projectile, this.player2.x, this.player2.y);

      // Check if projectile hits Player 1 (only if fired by Player 2)
      if (projectile.active && projectile.ownerId !== this.player1.playerId) {
        if (this.checkHit(projectile, this.player1)) {
          continue; // projectile was destroyed, move to next one
        }
      }

      // Check if projectile hits Player 2 (only if fired by Player 1)
      if (projectile.active && projectile.ownerId !== this.player2.playerId) {
        this.checkHit(projectile, this.player2);
      }
    }

    // ─── Update HUD ───
    this.updateHUD();
  }
}
