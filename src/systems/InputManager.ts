// ─── Maps keyboard keys AND gamepad buttons to named actions ───
// The Player class just asks "is jump pressed?" without caring
// whether it came from a keyboard key or an Xbox controller button.

import Phaser from "phaser";
import { ControlMapping } from "../config/PlayerConfig";

// Xbox button indices (standard mapping)
const BUTTON_A = 0;
const BUTTON_B = 1;
const BUTTON_X = 2;
const BUTTON_Y = 3;
const BUTTON_DPAD_LEFT = 14;
const BUTTON_DPAD_RIGHT = 15;

// Stick dead-zone threshold
const STICK_THRESHOLD = 0.5;

/**
 * Holds Phaser Key objects AND gamepad references for one player's controls.
 * Created once when the player spawns, then queried every frame.
 */
export class InputManager {
  // Keyboard keys
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  jump: Phaser.Input.Keyboard.Key;
  shoot: Phaser.Input.Keyboard.Key;
  shield: Phaser.Input.Keyboard.Key;
  switchWeapon: Phaser.Input.Keyboard.Key;

  // Gamepad references
  private scene: Phaser.Scene;
  private gamepadIndex: number;

  // Two maps for "just pressed" detection: compare this frame vs last frame
  private prevButtonState: Map<number, boolean> = new Map();
  private currButtonState: Map<number, boolean> = new Map();

  constructor(scene: Phaser.Scene, controls: ControlMapping, gamepadIndex: number = 0) {
    this.scene = scene;
    this.gamepadIndex = gamepadIndex;

    // Set up keyboard keys
    const keyboard = scene.input.keyboard!;
    this.left = keyboard.addKey(controls.left);
    this.right = keyboard.addKey(controls.right);
    this.jump = keyboard.addKey(controls.jump);
    this.shoot = keyboard.addKey(controls.shoot);
    this.shield = keyboard.addKey(controls.shield);
    this.switchWeapon = keyboard.addKey(controls.switchWeapon);

    // Initialize button state maps
    for (const btn of [BUTTON_A, BUTTON_B, BUTTON_X, BUTTON_Y]) {
      this.prevButtonState.set(btn, false);
      this.currButtonState.set(btn, false);
    }
  }

  // ─── Gamepad helpers ───

  /** Get this player's gamepad (may be undefined if not connected) */
  private getGamepad(): Phaser.Input.Gamepad.Gamepad | undefined {
    const pads = this.scene.input.gamepad?.gamepads;
    if (!pads) return undefined;

    // Find the Nth connected pad (browser indices can have gaps,
    // so we can't rely on getPad(index) matching 0→P1, 1→P2)
    let count = 0;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i]) {
        if (count === this.gamepadIndex) return pads[i];
        count++;
      }
    }
    return undefined;
  }

  /** Is a gamepad button currently held down? */
  private isButtonDown(buttonIndex: number): boolean {
    const pad = this.getGamepad();
    if (!pad) return false;
    const button = pad.buttons[buttonIndex];
    return button ? button.pressed : false;
  }

  /** Was a gamepad button just pressed this frame (down now, up last frame)? */
  private isButtonJustDown(buttonIndex: number): boolean {
    const current = this.currButtonState.get(buttonIndex) ?? false;
    const previous = this.prevButtonState.get(buttonIndex) ?? false;
    return current && !previous;
  }

  /**
   * Must be called once per frame BEFORE checking any inputs.
   * Shifts curr→prev, then polls fresh gamepad state into curr.
   */
  update(): void {
    for (const btn of [BUTTON_A, BUTTON_B, BUTTON_X, BUTTON_Y]) {
      // Last frame's current becomes this frame's previous
      this.prevButtonState.set(btn, this.currButtonState.get(btn) ?? false);
      // Poll the live gamepad state for this frame
      this.currButtonState.set(btn, this.isButtonDown(btn));
    }
  }

  // ─── Action queries (keyboard OR gamepad) ───

  /** Is the player holding left? */
  isLeftDown(): boolean {
    if (this.left.isDown) return true;
    const pad = this.getGamepad();
    if (!pad) return false;
    return pad.leftStick.x < -STICK_THRESHOLD || this.isButtonDown(BUTTON_DPAD_LEFT);
  }

  /** Is the player holding right? */
  isRightDown(): boolean {
    if (this.right.isDown) return true;
    const pad = this.getGamepad();
    if (!pad) return false;
    return pad.leftStick.x > STICK_THRESHOLD || this.isButtonDown(BUTTON_DPAD_RIGHT);
  }

  /** Was jump just pressed this frame? (keyboard OR A button) */
  isJumpJustPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.jump) || this.isButtonJustDown(BUTTON_A);
  }

  /** Was shoot just pressed this frame? (keyboard OR X button) */
  isShootJustPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.shoot) || this.isButtonJustDown(BUTTON_X);
  }

  /** Was shield just pressed this frame? (keyboard OR B button) */
  isShieldJustPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.shield) || this.isButtonJustDown(BUTTON_B);
  }

  /** Was weapon-switch just pressed this frame? (keyboard OR Y button) */
  isSwitchWeaponJustPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.switchWeapon) || this.isButtonJustDown(BUTTON_Y);
  }
}
