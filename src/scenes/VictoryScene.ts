// ─── Victory screen: shows the winner, press SPACE to replay ───

import Phaser from "phaser";
import { SCREEN, COLORS } from "../config/GameConfig";

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super({ key: "VictoryScene" });
  }

  /**
   * The GameScene passes data when switching to this scene:
   *   this.scene.start("VictoryScene", { winnerName: "Player 1", winnerColor: "#3399ff" })
   */
  create(data: { winnerName: string; winnerColor: string }): void {
    // ─── Background ───
    this.cameras.main.setBackgroundColor(COLORS.SKY);

    // ─── "Victory!" heading ───
    this.add.text(SCREEN.WIDTH / 2, 150, "VICTORY!", {
      fontSize: "56px",
      color: "#222",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // ─── Winner name ───
    const winnerColor = data.winnerColor || "#fff";
    this.add.text(SCREEN.WIDTH / 2, 240, data.winnerName + " wins!", {
      fontSize: "32px",
      color: winnerColor,
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // ─── Trophy / celebration text ───
    this.add.text(SCREEN.WIDTH / 2, 310, "Reached the flag first!", {
      fontSize: "18px",
      color: "#444",
      fontFamily: "monospace",
    }).setOrigin(0.5);

    // ─── Replay prompt ───
    const replayText = this.add.text(SCREEN.WIDTH / 2, 440, "Press SPACE or A to play again", {
      fontSize: "20px",
      color: "#222",
      fontFamily: "monospace",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // Blinking prompt
    this.tweens.add({
      targets: replayText,
      alpha: 0.3,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // ─── Menu option ───
    this.add.text(SCREEN.WIDTH / 2, 480, "Press M or B for menu", {
      fontSize: "14px",
      color: "#666",
      fontFamily: "monospace",
    }).setOrigin(0.5);

    // ─── Key listeners ───
    this.input.keyboard!.once("keydown-SPACE", () => {
      this.scene.start("GameScene");
    });

    this.input.keyboard!.once("keydown-M", () => {
      this.scene.start("MenuScene");
    });
  }

  /** Poll gamepad buttons: A = replay, B = menu */
  update(): void {
    const pads = this.input.gamepad?.gamepads;
    if (!pads) return;

    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed) {
        this.scene.start("GameScene");
        return;
      }
      if (pad.buttons[1]?.pressed) {
        this.scene.start("MenuScene");
        return;
      }
    }
  }
}
