import { Scene, GameObjects, Structs, Input, Math as PhaserMath } from 'phaser';
import type { GridCoord, Direction } from '../game/types';
import {
  GRID_COLS,
  GRID_ROWS,
  START_COL,
  START_ROW,
  DOOR_COL,
  DOOR_ROW,
  gridToWorld,
  calculateMove,
} from '../game/gridConfig';

const BUFFER_WINDOW_MS = 100;

export class Game extends Scene {
  private playerCoord: GridCoord = { col: START_COL, row: START_ROW };
  private playerFacing: Direction = 'UP';
  private stage: number = 1;
  private isMoving: boolean = false;
  private isTransitioning: boolean = false;

  // Input Buffering & Hold-to-Move Engine
  private heldDirection: Direction | null = null;
  private activeKeys: Set<string> = new Set();
  private queuedDirection: Direction | null = null;
  private queuedTimestamp: number = 0;

  private tileSize: number = 48;
  private gridOriginX: number = 0;
  private gridOriginY: number = 0;

  // 2.5D Diorama Architectural Elements
  private slabGfx: GameObjects.Graphics | null = null;
  private wallSprites: GameObjects.Image[] = [];
  private tunnelInterior: GameObjects.Image | null = null;
  private tunnelGlow: GameObjects.Arc | null = null;
  private tunnelLintel: GameObjects.Image | null = null;

  // Exit Threshold & Skid Shards
  private exitGlyph: GameObjects.Image | null = null;
  private playerSprite: GameObjects.Image | null = null;
  private playerReflection: GameObjects.Image | null = null;
  private skidEmitter: GameObjects.Particles.ParticleEmitter | null = null;
  private skidSprayDirection: Direction = 'UP';

  // HUD Elements
  private hudContainer: GameObjects.Container | null = null;
  private stageTitleText: GameObjects.Text | null = null;
  private dpadContainer: GameObjects.Container | null = null;

  // Touch Tracking
  private touchStartX: number = 0;
  private touchStartY: number = 0;

  constructor() {
    super('Game');
  }

  init(): void {
    this.playerCoord = { col: START_COL, row: START_ROW };
    this.playerFacing = 'UP';
    this.stage = 1;
    this.isMoving = false;
    this.isTransitioning = false;

    this.heldDirection = null;
    this.activeKeys.clear();
    this.queuedDirection = null;
    this.queuedTimestamp = 0;

    this.slabGfx = null;
    this.wallSprites = [];
    this.tunnelInterior = null;
    this.tunnelGlow = null;
    this.tunnelLintel = null;

    this.exitGlyph = null;
    this.playerSprite = null;
    this.playerReflection = null;
    this.skidEmitter = null;
    this.skidSprayDirection = 'UP';

    this.hudContainer = null;
    this.stageTitleText = null;
    this.dpadContainer = null;
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(0x040810);

    // 1. Ambient Arctic Snow (Depth 0 - strictly in background behind HUD)
    if (this.textures.exists('snowflake')) {
      const snow = this.add.particles(0, 0, 'snowflake', {
        x: { min: -50, max: 2000 },
        y: -10,
        lifespan: 6000,
        speedY: { min: 25, max: 70 },
        speedX: { min: -12, max: 12 },
        scale: { min: 0.3, max: 0.8 },
        alpha: { start: 0.5, end: 0.05 },
      });
      snow.setDepth(0);
    }

    // 2. Monolithic Glacial Base Slab & Unified Ice Sheet Graphics (Depth 1)
    this.slabGfx = this.add.graphics();
    this.slabGfx.setDepth(1);

    // 3. Northern Stone Retaining Wall & Recessed Portal (Depth 2 & Depth 12)
    this.createNorthernArchitecture();

    // 4. Floor Exit Threshold Glyph (Depth 4)
    this.createExitGlyph();

    // 5. Kinetic Skid Particle Spray (Depth 8)
    this.createSkidEmitter();

    // 6. Player & Inverted Reflection (Depth 9 & 10)
    this.createPlayer();

    // 7. Minimalist HUD (Depth 25)
    this.createHud();

    // 8. Mobile On-Screen Controls (Depth 25)
    this.createMobileControls();

    // 9. Input Listeners
    this.setupInput();

    // 10. Responsive Layout
    this.updateLayout(width, height);
    this.scale.on('resize', (gameSize: Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    });
  }

  private createNorthernArchitecture(): void {
    // 1. Recessed Tunnel Interior Chamber (Depth 2 - Behind player)
    this.tunnelGlow = this.add.circle(0, 0, 24, 0x38bdf8, 0.45);
    this.tunnelGlow.setDepth(2);

    this.tunnelInterior = this.add.image(0, 0, 'tunnel_interior');
    this.tunnelInterior.setDepth(2);

    // Subtle pulsing portal glow inside tunnel
    this.tweens.add({
      targets: this.tunnelGlow,
      alpha: { from: 0.25, to: 0.7 },
      scale: { from: 0.85, to: 1.2 },
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 2. Northern Retaining Wall Segments (Depth 11 - In front of tunnel interior)
    this.wallSprites = [];
    for (let c = 0; c < GRID_COLS; c++) {
      if (c === DOOR_COL) {
        // Doorway column has the tunnel lintel instead
        continue;
      }
      const wall = this.add.image(0, 0, 'wall_segment');
      wall.setDepth(11);
      this.wallSprites.push(wall);
    }

    // 3. Arched Gateway Front Lintel (Depth 12 - In FRONT of player, occluding them as they walk under!)
    this.tunnelLintel = this.add.image(0, 0, 'tunnel_lintel');
    this.tunnelLintel.setDepth(12);
  }

  private createExitGlyph(): void {
    this.exitGlyph = this.add.image(0, 0, 'exit_glyph');
    this.exitGlyph.setDepth(4);
    this.exitGlyph.setAlpha(0.7);

    // Floating chevron animation at threshold
    this.tweens.add({
      targets: this.exitGlyph,
      y: '-=4',
      alpha: { from: 0.55, to: 0.9 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createSkidEmitter(): void {
    if (this.textures.exists('ice_shard')) {
      this.skidEmitter = this.add.particles(0, 0, 'ice_shard', {
        lifespan: 240,
        radial: false,
        speedX: () => {
          if (this.skidSprayDirection === 'LEFT') {
            // Moving left -> spray right (+x) behind player
            return PhaserMath.Between(40, 110);
          } else if (this.skidSprayDirection === 'RIGHT') {
            // Moving right -> spray left (-x) behind player
            return PhaserMath.Between(-110, -40);
          }
          // Vertical movement -> slight lateral scatter
          return PhaserMath.Between(-30, 30);
        },
        speedY: () => {
          if (this.skidSprayDirection === 'UP') {
            // Moving up -> spray down (+y) behind player
            return PhaserMath.Between(40, 110);
          } else if (this.skidSprayDirection === 'DOWN') {
            // Moving down -> spray up (-y) behind player
            return PhaserMath.Between(-110, -40);
          }
          // Horizontal movement -> slight vertical scatter
          return PhaserMath.Between(-30, 30);
        },
        scale: { start: 0.8, end: 0.1 },
        alpha: { start: 0.9, end: 0 },
        emitting: false,
      });
      this.skidEmitter.setDepth(8);
    }
  }

  private createPlayer(): void {
    this.playerFacing = 'UP';

    // 1. Real-time Inverted Mirror Reflection on the Ice Floor (Depth 9)
    this.playerReflection = this.add.image(0, 0, 'wanderer_up');
    this.playerReflection.setDepth(9);
    this.playerReflection.setTint(0x7dd3fc);
    this.playerReflection.setAlpha(0.28);
    this.playerReflection.setFlipY(true);

    // 2. Main Player Sprite (Depth 10 - Beneath Wall & Lintel Depth 11 & 12)
    this.playerSprite = this.add.image(0, 0, 'wanderer_up');
    this.playerSprite.setDepth(10);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0);
    this.hudContainer.setDepth(25);

    this.stageTitleText = this.add
      .text(0, 0, `NARROW PATH NORTH • STAGE 01`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.hudContainer.add(this.stageTitleText);
  }

  private createMobileControls(): void {
    this.dpadContainer = this.add.container(0, 0);

    const makeButton = (
      relX: number,
      relY: number,
      label: string,
      direction: Direction
    ): void => {
      // Direct Arc circle primitive with 1:1 exact hit testing
      const bg = this.add.circle(relX, relY, 24, 0x071a2e, 0.65);
      bg.setStrokeStyle(1.5, 0x38bdf8, 0.4);
      bg.setInteractive({ useHandCursor: true });

      const text = this.add
        .text(relX, relY, label, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#e2e8f0',
        })
        .setOrigin(0.5);
      text.disableInteractive();

      bg.on('pointerdown', () => {
        bg.setFillStyle(0x0284c7, 0.9);
        bg.setStrokeStyle(2, 0x7dd3fc, 0.95);
        this.heldDirection = direction;
        this.handleMove(direction);
      });

      const resetBtn = (): void => {
        bg.setFillStyle(0x071a2e, 0.65);
        bg.setStrokeStyle(1.5, 0x38bdf8, 0.4);
        if (this.heldDirection === direction) {
          this.heldDirection = null;
        }
        if (this.queuedDirection === direction) {
          this.queuedDirection = null;
        }
      };

      bg.on('pointerup', resetBtn);
      bg.on('pointerout', resetBtn);

      this.dpadContainer?.add([bg, text]);
    };

    makeButton(0, -34, '▲', 'UP');
    makeButton(0, 34, '▼', 'DOWN');
    makeButton(-46, 0, '◀', 'LEFT');
    makeButton(46, 0, '▶', 'RIGHT');

    this.dpadContainer.setDepth(25);
  }

  private keyToDirection(key: string): Direction | null {
    if (key === 'ARROWUP' || key === 'W') return 'UP';
    if (key === 'ARROWDOWN' || key === 'S') return 'DOWN';
    if (key === 'ARROWLEFT' || key === 'A') return 'LEFT';
    if (key === 'ARROWRIGHT' || key === 'D') return 'RIGHT';
    return null;
  }

  private updateHeldDirectionFromActiveKeys(): void {
    for (const key of this.activeKeys) {
      const dir = this.keyToDirection(key);
      if (dir) {
        this.heldDirection = dir;
        return;
      }
    }
    this.heldDirection = null;
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
        const key = event.key.toUpperCase();
        const dir = this.keyToDirection(key);
        if (dir) {
          // Prevent OS typematic repeat events from spamming and re-queueing the held direction
          if (event.repeat && this.heldDirection === dir) {
            return;
          }
          this.activeKeys.add(key);
          this.heldDirection = dir;
          this.handleMove(dir);
        }
      });

      this.input.keyboard.on('keyup', (event: KeyboardEvent) => {
        const key = event.key.toUpperCase();
        const dir = this.keyToDirection(key);
        this.activeKeys.delete(key);
        this.updateHeldDirectionFromActiveKeys();

        // Release Flush: Immediately cancel any buffered move in the released direction
        if (dir && this.queuedDirection === dir) {
          this.queuedDirection = null;
        }
      });
    }

    // Touch Swipe Input
    this.input.on('pointerdown', (pointer: Input.Pointer) => {
      this.touchStartX = pointer.x;
      this.touchStartY = pointer.y;
    });

    this.input.on('pointerup', (pointer: Input.Pointer) => {
      const deltaX = pointer.x - this.touchStartX;
      const deltaY = pointer.y - this.touchStartY;
      const distance = Math.hypot(deltaX, deltaY);

      if (distance >= 24) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          this.handleMove(deltaX > 0 ? 'RIGHT' : 'LEFT');
        } else {
          this.handleMove(deltaY > 0 ? 'DOWN' : 'UP');
        }
      }
    });
  }

  private handleMove(direction: Direction): void {
    if (this.isTransitioning) {
      return;
    }

    if (this.isMoving) {
      // Only buffer if it's a different direction (intent to turn a corner).
      // Continuous sliding in the same direction is handled exclusively by heldDirection.
      if (direction !== this.heldDirection) {
        this.queuedDirection = direction;
        this.queuedTimestamp = this.time.now;
      }
      return;
    }

    this.executeMove(direction);
  }

  private executeMove(direction: Direction): void {
    this.updateFacingTexture(direction);

    const result = calculateMove(this.playerCoord, direction);

    if (!result.valid) {
      this.queuedDirection = null;
      this.playBlockedBump(direction);
      return;
    }

    if (result.isExit) {
      this.queuedDirection = null;
      this.advanceStage();
      return;
    }

    // Kinetic Skid Spray & Carved Groove
    this.triggerSkidSpray(direction);
    this.spawnSkateGroove(this.playerCoord.col, this.playerCoord.row, direction);

    this.isMoving = true;
    this.playerCoord = result.nextCoord;

    const targetPos = gridToWorld(
      this.playerCoord.col,
      this.playerCoord.row,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    const baseScale = (this.tileSize / 48) * 0.95;
    const isVertical = direction === 'UP' || direction === 'DOWN';
    const stretchX = isVertical ? baseScale * 0.88 : baseScale * 1.15;
    const stretchY = isVertical ? baseScale * 1.15 : baseScale * 0.88;

    let tiltAngle = 0;
    if (direction === 'LEFT') tiltAngle = -5;
    else if (direction === 'RIGHT') tiltAngle = 5;

    const slideDuration = 135;

    // Move Main Player
    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        x: targetPos.x,
        y: targetPos.y,
        scaleX: stretchX,
        scaleY: stretchY,
        angle: tiltAngle,
        duration: slideDuration,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.onSlideComplete(baseScale);
        },
      });
    }

    // Move Mirror Reflection
    if (this.playerReflection) {
      const reflectionTargetY = targetPos.y + this.tileSize * 0.28;
      this.tweens.add({
        targets: this.playerReflection,
        x: targetPos.x,
        y: reflectionTargetY,
        scaleX: stretchX,
        scaleY: stretchY * 0.65,
        angle: -tiltAngle * 0.5,
        duration: slideDuration,
        ease: 'Quad.easeOut',
      });
    }

    if (!this.playerSprite && !this.playerReflection) {
      this.isMoving = false;
    }
  }

  private onSlideComplete(baseScale: number): void {
    // 1. Check if a direction is currently held down (continuous hold-to-glide!)
    if (this.heldDirection !== null) {
      const nextResult = calculateMove(this.playerCoord, this.heldDirection);
      if (nextResult.valid) {
        this.executeMove(this.heldDirection);
        return;
      }
    }

    // 2. Check for a fresh queued input
    const now = this.time.now;
    const hasFreshQueue =
      this.queuedDirection !== null &&
      now - this.queuedTimestamp <= BUFFER_WINDOW_MS;

    if (hasFreshQueue && this.queuedDirection !== null) {
      const nextDir = this.queuedDirection;
      this.queuedDirection = null;

      const nextResult = calculateMove(this.playerCoord, nextDir);
      if (nextResult.valid) {
        // Continuous glide chaining! Immediately execute next slide without stopping to settle
        this.executeMove(nextDir);
        return;
      }
    }

    // No queued or held move (or blocked move): play smooth settle bounce into idle
    this.queuedDirection = null;

    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        scaleX: baseScale,
        scaleY: baseScale,
        angle: 0,
        duration: 75,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.isMoving = false;
          this.checkQueuedMove();
        },
      });
    } else {
      this.isMoving = false;
    }

    if (this.playerReflection) {
      this.tweens.add({
        targets: this.playerReflection,
        scaleX: baseScale,
        scaleY: baseScale * 0.65,
        angle: 0,
        duration: 75,
        ease: 'Back.easeOut',
      });
    }
  }

  private checkQueuedMove(): void {
    if (this.isMoving || this.isTransitioning) return;

    if (this.heldDirection !== null) {
      const nextResult = calculateMove(this.playerCoord, this.heldDirection);
      if (nextResult.valid) {
        this.executeMove(this.heldDirection);
        return;
      }
    }

    const now = this.time.now;
    if (
      this.queuedDirection !== null &&
      now - this.queuedTimestamp <= BUFFER_WINDOW_MS
    ) {
      const dir = this.queuedDirection;
      this.queuedDirection = null;
      this.executeMove(dir);
    }
  }

  private triggerSkidSpray(direction: Direction): void {
    if (!this.skidEmitter || !this.playerSprite) return;

    this.skidSprayDirection = direction;
    this.skidEmitter.emitParticleAt(this.playerSprite.x, this.playerSprite.y, 7);
  }

  private spawnSkateGroove(
    col: number,
    row: number,
    direction: Direction
  ): void {
    const pos = gridToWorld(
      col,
      row,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    const groove = this.add.image(pos.x, pos.y, 'skate_groove');
    groove.setDepth(5);
    groove.setScale((this.tileSize / 64) * 0.85);
    groove.setAlpha(0.6);

    if (direction === 'UP' || direction === 'DOWN') {
      groove.setRotation(Math.PI / 2);
    } else {
      groove.setRotation(0);
    }

    this.tweens.add({
      targets: groove,
      alpha: 0,
      scaleX: (this.tileSize / 64) * 0.5,
      duration: 450,
      ease: 'Sine.easeOut',
      onComplete: () => {
        groove.destroy();
      },
    });
  }

  private playBlockedBump(direction: Direction): void {
    this.queuedDirection = null;
    if (!this.playerSprite) return;

    let nudgeX = 0;
    let nudgeY = 0;
    const amount = this.tileSize * 0.15;

    if (direction === 'UP') nudgeY = -amount;
    else if (direction === 'DOWN') nudgeY = amount;
    else if (direction === 'LEFT') nudgeX = -amount;
    else if (direction === 'RIGHT') nudgeX = amount;

    const currentX = this.playerSprite.x;
    const currentY = this.playerSprite.y;

    this.tweens.add({
      targets: this.playerSprite,
      x: currentX + nudgeX,
      y: currentY + nudgeY,
      duration: 50,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    if (this.playerReflection) {
      const refX = this.playerReflection.x;
      const refY = this.playerReflection.y;
      this.tweens.add({
        targets: this.playerReflection,
        x: refX + nudgeX,
        y: refY + nudgeY * 0.65,
        duration: 50,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }
  }

  private advanceStage(): void {
    this.isTransitioning = true;
    this.isMoving = true;
    this.queuedDirection = null;
    this.heldDirection = null;
    this.activeKeys.clear();
    this.stage += 1;

    // Physical 3D Entrance: Walk upward directly into the tunnel
    // Passing underneath the arch lintel (Depth 12) which occludes the player (Depth 10)!
    const doorwayTargetY = this.gridOriginY - this.tileSize * 0.55;
    const enterDuration = 200;

    // Fade camera out simultaneously with doorway entry
    this.cameras.main.fadeOut(enterDuration, 4, 8, 16);

    if (this.playerSprite) {
      this.tweens.killTweensOf(this.playerSprite);
      this.tweens.add({
        targets: this.playerSprite,
        y: doorwayTargetY,
        scaleX: (this.tileSize / 48) * 0.7,
        scaleY: (this.tileSize / 48) * 0.7,
        duration: enterDuration,
        ease: 'Quad.easeIn',
      });
    }

    if (this.playerReflection) {
      this.tweens.killTweensOf(this.playerReflection);
      this.tweens.add({
        targets: this.playerReflection,
        y: doorwayTargetY + this.tileSize * 0.2,
        scaleX: (this.tileSize / 48) * 0.7,
        scaleY: (this.tileSize / 48) * 0.45,
        alpha: 0,
        duration: enterDuration,
        ease: 'Quad.easeIn',
      });
    }

    // Robust timer for stage transition: guarantees execution and kills entrance tweens
    this.time.delayedCall(enterDuration + 20, () => {
      // 1. Kill any lingering entrance tweens completely
      if (this.playerSprite) {
        this.tweens.killTweensOf(this.playerSprite);
      }
      if (this.playerReflection) {
        this.tweens.killTweensOf(this.playerReflection);
      }

      // 2. Update HUD stage title text
      if (this.stageTitleText) {
        this.stageTitleText.setText(
          `NARROW PATH NORTH • STAGE ${String(this.stage).padStart(2, '0')}`
        );
      }

      // 3. Reset position to bottom row middle column (4, 8) facing UP
      this.playerCoord = { col: START_COL, row: START_ROW };
      this.updateFacingTexture('UP');

      const spawnPos = gridToWorld(
        this.playerCoord.col,
        this.playerCoord.row,
        this.gridOriginX,
        this.gridOriginY,
        this.tileSize
      );

      const baseScale = (this.tileSize / 48) * 0.95;

      // 4. Explicitly place character & reflection at bottom middle grid spawn
      if (this.playerSprite) {
        this.playerSprite.setPosition(spawnPos.x, spawnPos.y);
        this.playerSprite.setAlpha(0);
        this.playerSprite.setScale(baseScale);
        this.playerSprite.setAngle(0);

        this.tweens.add({
          targets: this.playerSprite,
          alpha: 1,
          duration: 180,
          ease: 'Linear',
          onComplete: () => {
            this.isMoving = false;
            this.isTransitioning = false;
          },
        });
      } else {
        this.isMoving = false;
        this.isTransitioning = false;
      }

      if (this.playerReflection) {
        this.playerReflection.setPosition(
          spawnPos.x,
          spawnPos.y + this.tileSize * 0.28
        );
        this.playerReflection.setAlpha(0);
        this.playerReflection.setScale(baseScale, baseScale * 0.65);
        this.playerReflection.setAngle(0);

        this.tweens.add({
          targets: this.playerReflection,
          alpha: 0.28,
          duration: 180,
          ease: 'Linear',
        });
      }

      // 5. Fade camera back in smoothly to reveal the new stage
      this.cameras.main.fadeIn(180, 4, 8, 16);
    });
  }

  private updateFacingTexture(direction: Direction): void {
    this.playerFacing = direction;
    let textureKey = 'wanderer_up';

    if (direction === 'DOWN') {
      textureKey = 'wanderer_down';
    } else if (direction === 'UP') {
      textureKey = 'wanderer_up';
    } else if (direction === 'RIGHT') {
      textureKey = 'wanderer_right';
    } else if (direction === 'LEFT') {
      textureKey = 'wanderer_left';
    }

    if (this.playerSprite) {
      this.playerSprite.setTexture(textureKey);
    }
    if (this.playerReflection) {
      this.playerReflection.setTexture(textureKey);
    }
  }

  private updateLayout(width: number, height: number): void {
    this.cameras.resize(width, height);

    // Calculate maximum available space for 9x9 grid + back wall with dedicated control clearance
    const hudReservedHeight = 70;
    const controlsReservedHeight = 115;
    const availableWidth = width - 28;
    const availableHeight = height - hudReservedHeight - controlsReservedHeight - 16;

    const computedTile = Math.floor(
      Math.min(availableWidth / GRID_COLS, availableHeight / (GRID_ROWS + 1.1))
    );

    // Crisp tile boundaries
    this.tileSize = Math.max(20, Math.min(52, computedTile));

    const totalGridWidth = this.tileSize * GRID_COLS;
    const totalGridHeight = this.tileSize * GRID_ROWS;

    this.gridOriginX = Math.round((width - totalGridWidth) / 2);
    // Position grid to allow ample space for the northern back wall above row 0
    this.gridOriginY = Math.round(hudReservedHeight * 0.65 + this.tileSize * 1.05);

    // 1. Draw Unified Glacial Ice Sheet on Monolithic Base Slab (Depth 1)
    if (this.slabGfx) {
      this.slabGfx.clear();

      // Cavern shadow behind diorama
      this.slabGfx.fillStyle(0x010308, 0.85);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX - 8,
        this.gridOriginY - this.tileSize * 0.9,
        totalGridWidth + 16,
        totalGridHeight + this.tileSize * 0.9 + 12,
        14
      );

      // Deep frozen bedrock core
      this.slabGfx.fillStyle(0x030b16, 1);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX - 4,
        this.gridOriginY - 4,
        totalGridWidth + 8,
        totalGridHeight + 8,
        10
      );

      // Unified Glacial Lake Ice Sheet (Pure, seamless frozen expanse without individual tile squares)
      this.slabGfx.fillStyle(0x071b30, 1);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX,
        this.gridOriginY,
        totalGridWidth,
        totalGridHeight,
        8
      );

      // Subsurface crystalline depth gradient / light absorption
      this.slabGfx.fillStyle(0x0d2847, 0.45);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX + 2,
        this.gridOriginY + 2,
        totalGridWidth - 4,
        totalGridHeight * 0.5,
        6
      );

      // Natural organic sub-surface ice fissures (wide expansive lake cracks)
      this.slabGfx.lineStyle(1.5, 0x7dd3fc, 0.16);
      this.slabGfx.beginPath();
      this.slabGfx.moveTo(this.gridOriginX + totalGridWidth * 0.15, this.gridOriginY + totalGridHeight * 0.75);
      this.slabGfx.lineTo(this.gridOriginX + totalGridWidth * 0.35, this.gridOriginY + totalGridHeight * 0.45);
      this.slabGfx.lineTo(this.gridOriginX + totalGridWidth * 0.6, this.gridOriginY + totalGridHeight * 0.35);
      this.slabGfx.lineTo(this.gridOriginX + totalGridWidth * 0.85, this.gridOriginY + totalGridHeight * 0.18);
      this.slabGfx.strokePath();

      this.slabGfx.lineStyle(1, 0x38bdf8, 0.12);
      this.slabGfx.beginPath();
      this.slabGfx.moveTo(this.gridOriginX + totalGridWidth * 0.35, this.gridOriginY + totalGridHeight * 0.45);
      this.slabGfx.lineTo(this.gridOriginX + totalGridWidth * 0.45, this.gridOriginY + totalGridHeight * 0.65);
      this.slabGfx.moveTo(this.gridOriginX + totalGridWidth * 0.6, this.gridOriginY + totalGridHeight * 0.35);
      this.slabGfx.lineTo(this.gridOriginX + totalGridWidth * 0.68, this.gridOriginY + totalGridHeight * 0.2);
      this.slabGfx.strokePath();

      // Trapped ancient micro-bubbles across the expanse
      this.slabGfx.fillStyle(0x7dd3fc, 0.25);
      const bubbleCoords = [
        [0.2, 0.25], [0.28, 0.7], [0.55, 0.6], [0.72, 0.4], [0.82, 0.8],
        [0.4, 0.85], [0.65, 0.15], [0.15, 0.5], [0.88, 0.3]
      ];
      for (const [bx, by] of bubbleCoords) {
        if (bx !== undefined && by !== undefined) {
          this.slabGfx.fillCircle(
            this.gridOriginX + totalGridWidth * bx,
            this.gridOriginY + totalGridHeight * by,
            2
          );
        }
      }

      // Frosted crystal perimeter border
      this.slabGfx.lineStyle(2, 0x38bdf8, 0.4);
      this.slabGfx.strokeRoundedRect(
        this.gridOriginX,
        this.gridOriginY,
        totalGridWidth,
        totalGridHeight,
        8
      );

      // Specular crystal edge reflection along top and left
      this.slabGfx.lineStyle(1, 0xffffff, 0.45);
      this.slabGfx.lineBetween(
        this.gridOriginX + 8,
        this.gridOriginY + 1,
        this.gridOriginX + totalGridWidth - 8,
        this.gridOriginY + 1
      );
      this.slabGfx.lineBetween(
        this.gridOriginX + 1,
        this.gridOriginY + 8,
        this.gridOriginX + 1,
        this.gridOriginY + totalGridHeight - 8
      );
    }

    const tileScale = this.tileSize / 64;

    // 2. Position Northern Retaining Wall & Portal
    let wallIndex = 0;
    for (let c = 0; c < GRID_COLS; c++) {
      const colX = this.gridOriginX + (c + 0.5) * this.tileSize;
      const wallY = this.gridOriginY - this.tileSize * 0.5;

      if (c === DOOR_COL) {
        // Option B: Grand Mountain Gatehouse with Crowning Snowdrift
        // Bottom edge aligns with the wall bottom on the ice floor; arch crowns naturally above
        const doorCenterY = wallY - 7 * tileScale;

        if (this.tunnelInterior) {
          this.tunnelInterior.setPosition(colX, doorCenterY);
          this.tunnelInterior.setScale(tileScale);
        }
        if (this.tunnelGlow) {
          this.tunnelGlow.setPosition(colX, doorCenterY + 4 * tileScale);
          this.tunnelGlow.setRadius(this.tileSize * 0.45);
        }
        if (this.tunnelLintel) {
          this.tunnelLintel.setPosition(colX, doorCenterY);
          this.tunnelLintel.setScale(tileScale);
        }
      } else {
        // Position stone wall segment
        const wallSeg = this.wallSprites[wallIndex];
        if (wallSeg) {
          wallSeg.setPosition(colX, wallY);
          wallSeg.setScale(tileScale);
          wallIndex++;
        }
      }
    }

    // 3. Position Exit Threshold Glyph on tile (4, 0)
    const doorWorld = gridToWorld(
      DOOR_COL,
      DOOR_ROW,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    if (this.exitGlyph) {
      this.exitGlyph.setPosition(doorWorld.x, doorWorld.y);
      this.exitGlyph.setScale(tileScale * 0.75);
    }

    // 4. Position Player & Mirror Reflection
    const playerWorld = gridToWorld(
      this.playerCoord.col,
      this.playerCoord.row,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    const basePlayerScale = (this.tileSize / 48) * 0.95;

    if (this.playerSprite) {
      this.playerSprite.setPosition(playerWorld.x, playerWorld.y);
      this.playerSprite.setScale(basePlayerScale);
      this.updateFacingTexture(this.playerFacing);
    }

    if (this.playerReflection) {
      this.playerReflection.setPosition(
        playerWorld.x,
        playerWorld.y + this.tileSize * 0.28
      );
      this.playerReflection.setScale(basePlayerScale, basePlayerScale * 0.65);
    }

    // 5. HUD Position (cleanly positioned with clearance above the wall)
    if (this.hudContainer) {
      this.hudContainer.setPosition(width / 2, 28);
    }

    // 6. Position Minimalist D-Pad (guaranteed dedicated clearance below the ice sheet)
    if (this.dpadContainer) {
      const boardBottom = this.gridOriginY + totalGridHeight;
      const remainingBottomSpace = height - boardBottom;
      const dpadY = Math.round(boardBottom + remainingBottomSpace * 0.52);
      this.dpadContainer.setPosition(width / 2, Math.max(boardBottom + 48, Math.min(height - 44, dpadY)));
      const dpadScale = Math.min(1, width / 440);
      this.dpadContainer.setScale(dpadScale);
    }
  }
}
