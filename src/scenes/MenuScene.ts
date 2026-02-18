// ─── Title screen with controls display ───
// Press SPACE to start the game.

import Phaser from "phaser";
import { SCREEN, COLORS } from "../config/GameConfig";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MenuScene" });
  }

  create(): void {
    // ─── Background ───
    this.cameras.main.setBackgroundColor(COLORS.SKY);

    // ─── Title ───
    this.add.text(SCREEN.WIDTH / 2, 80, "TWIN WARS", {
      fontSize: "48px",
      color: "#222",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // ─── Subtitle ───
    this.add.text(SCREEN.WIDTH / 2, 130, "Race to the flag. Shoot your rival!", {
      fontSize: "16px",
      color: "#444",
      fontFamily: "monospace",
    }).setOrigin(0.5);

    // ─── Controls table ───
    const controlsY = 190;
    const leftX = 140;
    const rightX = SCREEN.WIDTH - 140;

    // Player 1 header
    this.add.text(leftX, controlsY, "PLAYER 1 (Blue)", {
      fontSize: "18px",
      color: "#3399ff",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // Player 2 header
    this.add.text(rightX, controlsY, "PLAYER 2 (Red)", {
      fontSize: "18px",
      color: "#ff3333",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // Control lines for Player 1
    const p1Controls = [
      "Move:   A / D",
      "Jump:   W",
      "Shoot:  F",
      "Shield: G",
      "Weapon: R",
    ];

    // Control lines for Player 2
    const p2Controls = [
      "Move:   ← / →",
      "Jump:   ↑",
      "Shoot:  K",
      "Shield: L",
      "Weapon: I",
    ];

    const lineHeight = 24;
    const startY = controlsY + 30;

    for (let i = 0; i < p1Controls.length; i++) {
      const y = startY + i * lineHeight;

      this.add.text(leftX, y, p1Controls[i], {
        fontSize: "14px",
        color: "#333",
        fontFamily: "monospace",
      }).setOrigin(0.5);

      this.add.text(rightX, y, p2Controls[i], {
        fontSize: "14px",
        color: "#333",
        fontFamily: "monospace",
      }).setOrigin(0.5);
    }

    // ─── How to play ───
    this.add.text(SCREEN.WIDTH / 2, 380, "HOW TO PLAY", {
      fontSize: "18px",
      color: "#222",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const howToPlay = [
      "• Climb the platforms to reach the flag at the top",
      "• Shoot your opponent to knock them back",
      "• Use your shield to deflect projectiles",
      "• Switch between bow and gun with weapon key",
      "• First player to touch the flag wins!",
    ];

    for (let i = 0; i < howToPlay.length; i++) {
      this.add.text(SCREEN.WIDTH / 2, 410 + i * 22, howToPlay[i], {
        fontSize: "13px",
        color: "#444",
        fontFamily: "monospace",
      }).setOrigin(0.5);
    }

    // ─── Start prompt ───
    const startText = this.add.text(SCREEN.WIDTH / 2, 540, "Press SPACE or A to start", {
      fontSize: "20px",
      color: "#222",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // Blinking effect for the start prompt
    this.tweens.add({
      targets: startText,
      alpha: 0.3,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // ─── Listen for SPACE to start the game ───
    this.input.keyboard!.once("keydown-SPACE", () => {
      this.scene.start("GameScene");
    });
  }

  /** Poll gamepad A button to start the game */
  update(): void {
    const pads = this.input.gamepad?.gamepads;
    if (!pads) return;

    for (const pad of pads) {
      if (pad && pad.buttons[0]?.pressed) {
        this.scene.start("GameScene");
        return;
      }
    }
  }
}
