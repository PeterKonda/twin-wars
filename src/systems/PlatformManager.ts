// ─── Creates and manages static + moving platforms ───
// Platforms are arranged in a vertical climbing layout leading to the flag.

import Phaser from "phaser";
import { SCREEN, PLATFORM } from "../config/GameConfig";

/**
 * Creates the platform textures (ground and regular platforms).
 */
export function createPlatformTextures(scene: Phaser.Scene): void {
  const graphics = scene.add.graphics();

  // ─── Regular platform (120 x 16) ───
  graphics.fillStyle(PLATFORM.COLOR, 1);
  graphics.fillRect(0, 0, 120, 16);
  // Subtle top highlight
  graphics.lineStyle(1, 0x66cc66, 1);
  graphics.beginPath();
  graphics.moveTo(0, 0);
  graphics.lineTo(120, 0);
  graphics.strokePath();
  graphics.generateTexture("platform", 120, 16);

  // ─── Small platform (80 x 16) ───
  graphics.clear();
  graphics.fillStyle(PLATFORM.COLOR, 1);
  graphics.fillRect(0, 0, 80, 16);
  graphics.lineStyle(1, 0x66cc66, 1);
  graphics.beginPath();
  graphics.moveTo(0, 0);
  graphics.lineTo(80, 0);
  graphics.strokePath();
  graphics.generateTexture("platform-small", 80, 16);

  // ─── Moving platform (100 x 16, different color) ───
  graphics.clear();
  graphics.fillStyle(0x6688cc, 1); // blue-ish to indicate it moves
  graphics.fillRect(0, 0, 100, 16);
  graphics.lineStyle(1, 0x88aaee, 1);
  graphics.beginPath();
  graphics.moveTo(0, 0);
  graphics.lineTo(100, 0);
  graphics.strokePath();
  graphics.generateTexture("platform-moving", 100, 16);

  // ─── Ground (full width x 32) ───
  graphics.clear();
  graphics.fillStyle(PLATFORM.GROUND_COLOR, 1);
  graphics.fillRect(0, 0, SCREEN.WIDTH, 32);
  graphics.generateTexture("ground", SCREEN.WIDTH, 32);

  graphics.destroy();
}

/**
 * The PlatformManager creates the level layout and manages moving platforms.
 */
export class PlatformManager {
  private scene: Phaser.Scene;

  /** Static platforms — these don't move */
  staticPlatforms: Phaser.Physics.Arcade.StaticGroup;

  /** Moving platforms — these use tweens to slide back and forth */
  movingPlatforms: Phaser.Physics.Arcade.Group;

  /** The moving platform that carries the flag */
  flagPlatform: Phaser.Physics.Arcade.Sprite;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Create groups
    this.staticPlatforms = scene.physics.add.staticGroup();
    this.movingPlatforms = scene.physics.add.group({
      immovable: true,      // players can stand on them
      allowGravity: false,  // platforms don't fall
    });

    this.buildLevel();
  }

  /**
   * Builds the level layout.
   * Platforms are arranged from bottom to top so players climb upward.
   */
  private buildLevel(): void {
    // ─── Ground floor ───
    this.staticPlatforms.create(SCREEN.WIDTH / 2, SCREEN.HEIGHT - 16, "ground");

    // ─── Level layout (bottom to top) ───
    // All positions scaled 1.5x from the original 800×600 layout
    // Row 1 — two platforms near the bottom
    this.addStaticPlatform(225, 735);
    this.addStaticPlatform(975, 735);

    // Row 2 — offset stepping stones
    this.addStaticPlatform(600, 630);
    this.addSmallPlatform(150, 600);

    // Row 3 — introduce first moving platform
    this.addStaticPlatform(900, 525);
    this.addMovingPlatformHorizontal(450, 510, 225, 750);

    // Row 4 — more climbing
    this.addSmallPlatform(1050, 420);
    this.addStaticPlatform(225, 405);

    // Row 5 — another moving platform
    this.addMovingPlatformHorizontal(750, 315, 525, 975);
    this.addSmallPlatform(150, 300);

    // Row 6 — near the top
    this.addStaticPlatform(525, 210);
    this.addStaticPlatform(975, 195);

    // Row 7 — final approach to the flag
    this.addMovingPlatformHorizontal(300, 150, 150, 600);
    this.addSmallPlatform(900, 135);

    // Flag platform — moves left and right at the top
    this.flagPlatform = this.addMovingPlatformHorizontal(600, 82, 225, 975);
  }

  /** Helper: add a regular static platform */
  private addStaticPlatform(x: number, y: number): void {
    this.staticPlatforms.create(x, y, "platform");
  }

  /** Helper: add a small static platform */
  private addSmallPlatform(x: number, y: number): void {
    this.staticPlatforms.create(x, y, "platform-small");
  }

  /**
   * Helper: add a horizontally moving platform.
   *
   * @param x - Starting X position
   * @param y - Y position (stays constant)
   * @param minX - Left boundary of the movement range
   * @param maxX - Right boundary of the movement range
   */
  private addMovingPlatformHorizontal(
    x: number,
    y: number,
    minX: number,
    maxX: number
  ): Phaser.Physics.Arcade.Sprite {
    const platform = this.movingPlatforms.create(x, y, "platform-moving");

    // Animate the platform back and forth
    this.scene.tweens.add({
      targets: platform,
      x: maxX,
      duration: PLATFORM.MOVING_SPEED,
      ease: "Sine.easeInOut",  // smooth start/stop
      yoyo: true,              // go back to the start
      repeat: -1,              // loop forever

      // CRITICAL: Without this, the physics body doesn't follow the sprite
      // and players will fall through the moving platform!
      onUpdate: () => {
        (platform.body as Phaser.Physics.Arcade.Body).updateFromGameObject();
      },
    });

    return platform;
  }

  /** Clean up when the scene ends */
  destroy(): void {
    this.staticPlatforms.destroy(true);
    this.movingPlatforms.destroy(true);
  }
}
