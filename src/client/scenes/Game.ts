import { Scene, GameObjects, Structs, Geom, Input } from 'phaser';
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

const BUFFER_WINDOW_MS = 260;

export class Game extends Scene {
  private playerCoord: GridCoord = { col: START_COL, row: START_ROW };
  private playerFacing: Direction = 'UP';
  private stage: number = 1;
  private isMoving: boolean = false;
  private isTransitioning: boolean = false;

  // Input Buffering & Move Queuing
  private queuedDirection: Direction | null = null;
  private queuedTimestamp: number = 0;

  private tileSize: number = 48;
  private gridOriginX: number = 0;
  private gridOriginY: number = 0;

  // 2.5D Diorama Architectural Elements
  private slabGfx: GameObjects.Graphics | null = null;
  private cliffSprites: GameObjects.Image[] = [];
  private wallSprites: GameObjects.Image[] = [];
  private tunnelInterior: GameObjects.Image | null = null;
  private tunnelGlow: GameObjects.Arc | null = null;
  private tunnelLintel: GameObjects.Image | null = null;

  // Grid & Floor Visuals
  private gridContainer: GameObjects.Container | null = null;
  private tileSprites: GameObjects.Image[][] = [];
  private sheenSprite: GameObjects.Image | null = null;
  private sheenMaskGfx: GameObjects.Graphics | null = null;
  private exitGlyph: GameObjects.Image | null = null;

  // Player & Mirror Reflection
  private playerSprite: GameObjects.Image | null = null;
  private playerReflection: GameObjects.Image | null = null;
  private skidEmitter: GameObjects.Particles.ParticleEmitter | null = null;

  // HUD Elements
  private hudContainer: GameObjects.Container | null = null;
  private stageTitleText: GameObjects.Text | null = null;
  private stageSubtitleText: GameObjects.Text | null = null;
  private hintText: GameObjects.Text | null = null;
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
    this.queuedDirection = null;
    this.queuedTimestamp = 0;

    this.slabGfx = null;
    this.cliffSprites = [];
    this.wallSprites = [];
    this.tunnelInterior = null;
    this.tunnelGlow = null;
    this.tunnelLintel = null;

    this.gridContainer = null;
    this.tileSprites = [];
    this.sheenSprite = null;
    this.sheenMaskGfx = null;
    this.exitGlyph = null;

    this.playerSprite = null;
    this.playerReflection = null;
    this.skidEmitter = null;

    this.hudContainer = null;
    this.stageTitleText = null;
    this.stageSubtitleText = null;
    this.hintText = null;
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

    // 2. Monolithic Glacial Base Slab Graphics (Depth 1)
    this.slabGfx = this.add.graphics();
    this.slabGfx.setDepth(1);

    // 3. 3D Front Extruded Cliff Face with Icicles (Depth 1)
    this.createCliffFace();

    // 4. Northern Stone Retaining Wall & Recessed Portal (Depth 2 & Depth 12)
    this.createNorthernArchitecture();

    // 5. 9x9 Glassy Ice Tiles (Depth 3)
    this.createGrid();

    // 6. Floor Exit Glyph (Depth 4)
    this.createExitGlyph();

    // 7. Dynamic Specular Light Sweep (Depth 5)
    this.createSpecularSheen();

    // 8. Kinetic Skid Particle Spray (Depth 8)
    this.createSkidEmitter();

    // 9. Player & Inverted Reflection (Depth 9 & 10)
    this.createPlayer();

    // 10. Minimalist HUD (Depth 25)
    this.createHud();

    // 11. Mobile On-Screen Controls (Depth 25)
    this.createMobileControls();

    // 12. Input Listeners
    this.setupInput();

    // 13. Responsive Layout
    this.updateLayout(width, height);
    this.scale.on('resize', (gameSize: Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    });
  }

  private createCliffFace(): void {
    this.cliffSprites = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const key =
        c === 0
          ? 'cliff_face_left'
          : c === GRID_COLS - 1
            ? 'cliff_face_right'
            : 'cliff_face_mid';
      const cliff = this.add.image(0, 0, key);
      cliff.setDepth(1);
      this.cliffSprites.push(cliff);
    }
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
      const key =
        c === 0
          ? 'wall_tower_left'
          : c === GRID_COLS - 1
            ? 'wall_tower_right'
            : 'wall_segment';
      const wall = this.add.image(0, 0, key);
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

  private createGrid(): void {
    this.gridContainer = this.add.container(0, 0);
    this.gridContainer.setDepth(3);
    this.tileSprites = [];

    for (let r = 0; r < GRID_ROWS; r++) {
      const rowArr: GameObjects.Image[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        // Deterministic pseudo-random distribution across 4 crystal variants
        const hash = (c * 17 + r * 31 + (c ^ r) * 7) % 100;
        let variantKey = 'ice_tile_0';
        if (hash < 20) {
          variantKey = 'ice_tile_1';
        } else if (hash < 35) {
          variantKey = 'ice_tile_2';
        } else if (hash < 50) {
          variantKey = 'ice_tile_3';
        }

        const tile = this.add.image(0, 0, variantKey);
        this.gridContainer.add(tile);
        rowArr.push(tile);
      }
      this.tileSprites.push(rowArr);
    }
  }

  private createSpecularSheen(): void {
    if (this.textures.exists('sheen_band')) {
      this.sheenSprite = this.add.image(0, 0, 'sheen_band');
      this.sheenSprite.setDepth(5);
      this.sheenSprite.setRotation(-0.6);
      this.sheenSprite.setAlpha(0.28);
      this.sheenSprite.setBlendMode('ADD');

      this.sheenMaskGfx = this.make.graphics({ x: 0, y: 0 });
      const mask = this.sheenMaskGfx.createGeometryMask();
      this.sheenSprite.setMask(mask);
    }
  }

  private createSkidEmitter(): void {
    if (this.textures.exists('ice_shard')) {
      this.skidEmitter = this.add.particles(0, 0, 'ice_shard', {
        lifespan: 240,
        speed: { min: 40, max: 120 },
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

    // Subtle breathing / idle hover tween
    this.tweens.add({
      targets: this.playerSprite,
      scaleY: { from: 1, to: 0.96 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0);
    this.hudContainer.setDepth(25);

    this.stageTitleText = this.add
      .text(0, -12, `NARROW PATH NORTH • STAGE 01`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.stageSubtitleText = this.add
      .text(0, 10, 'GLACIAL PASSAGE', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '11px',
        color: '#38bdf8',
        letterSpacing: 4,
      })
      .setOrigin(0.5);

    this.hintText = this.add
      .text(0, 30, 'Head North • [W,A,S,D] • Arrows • Swipe to slide', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        color: '#64748b',
      })
      .setOrigin(0.5);

    this.hudContainer.add([
      this.stageTitleText,
      this.stageSubtitleText,
      this.hintText,
    ]);
  }

  private createMobileControls(): void {
    this.dpadContainer = this.add.container(0, 0);

    const makeButton = (
      relX: number,
      relY: number,
      label: string,
      direction: Direction
    ): GameObjects.Container => {
      const bg = this.add.circle(relX, relY, 20, 0x071a2e, 0.45);
      bg.setStrokeStyle(1.5, 0x38bdf8, 0.35);

      const text = this.add
        .text(relX, relY, label, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#e2e8f0',
        })
        .setOrigin(0.5);

      const btnContainer = this.add.container(0, 0, [bg, text]);
      btnContainer.setSize(40, 40);
      btnContainer.setInteractive(
        new Geom.Circle(relX, relY, 20),
        Geom.Circle.Contains
      );

      btnContainer.on('pointerdown', () => {
        bg.setFillStyle(0x0284c7, 0.85);
        bg.setStrokeStyle(2, 0x7dd3fc, 0.9);
        this.handleMove(direction);
      });

      btnContainer.on('pointerup', () => {
        bg.setFillStyle(0x071a2e, 0.45);
        bg.setStrokeStyle(1.5, 0x38bdf8, 0.35);
      });

      btnContainer.on('pointerout', () => {
        bg.setFillStyle(0x071a2e, 0.45);
        bg.setStrokeStyle(1.5, 0x38bdf8, 0.35);
      });

      return btnContainer;
    };

    const upBtn = makeButton(0, -30, '▲', 'UP');
    const downBtn = makeButton(0, 30, '▼', 'DOWN');
    const leftBtn = makeButton(-40, 0, '◀', 'LEFT');
    const rightBtn = makeButton(40, 0, '▶', 'RIGHT');

    this.dpadContainer.add([upBtn, downBtn, leftBtn, rightBtn]);
    this.dpadContainer.setDepth(25);
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
        const key = event.key.toUpperCase();
        if (key === 'ARROWUP' || key === 'W') {
          this.handleMove('UP');
        } else if (key === 'ARROWDOWN' || key === 'S') {
          this.handleMove('DOWN');
        } else if (key === 'ARROWLEFT' || key === 'A') {
          this.handleMove('LEFT');
        } else if (key === 'ARROWRIGHT' || key === 'D') {
          this.handleMove('RIGHT');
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
      // Buffer the move with fresh timestamp
      this.queuedDirection = direction;
      this.queuedTimestamp = this.time.now;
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

    const slideDuration = 100;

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

    // No queued move (or blocked next move): play smooth settle bounce into idle
    this.queuedDirection = null;

    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        scaleX: baseScale,
        scaleY: baseScale,
        angle: 0,
        duration: 65,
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
        duration: 65,
        ease: 'Back.easeOut',
      });
    }
  }

  private checkQueuedMove(): void {
    if (this.isMoving || this.isTransitioning) return;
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

    let sprayAngle = 90;
    if (direction === 'UP') {
      sprayAngle = 90;
    } else if (direction === 'DOWN') {
      sprayAngle = 270;
    } else if (direction === 'LEFT') {
      sprayAngle = 0;
    } else if (direction === 'RIGHT') {
      sprayAngle = 180;
    }

    this.skidEmitter.setAngle(sprayAngle);
    this.skidEmitter.emitParticleAt(
      this.playerSprite.x,
      this.playerSprite.y + this.tileSize * 0.22,
      7
    );
  }

  private updateFacingTexture(direction: Direction): void {
    this.playerFacing = direction;
    let textureKey = 'wanderer_up';

    if (direction === 'DOWN') {
      textureKey = 'wanderer_down';
    } else if (direction === 'LEFT') {
      textureKey = 'wanderer_left';
    } else if (direction === 'RIGHT') {
      textureKey = 'wanderer_right';
    }

    if (this.playerSprite) {
      this.playerSprite.setTexture(textureKey);
    }
    if (this.playerReflection) {
      this.playerReflection.setTexture(textureKey);
    }
  }

  private spawnSkateGroove(col: number, row: number, direction: Direction): void {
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
    this.queuedDirection = null;
    this.stage += 1;

    // Physical 3D Entrance: Walk upward directly *into* the tunnel
    // Passing underneath the arch lintel (Depth 12) which occludes the player (Depth 10)!
    const doorwayTargetY = this.gridOriginY - this.tileSize * 0.55;

    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        y: doorwayTargetY,
        alpha: 0.1,
        scale: (this.tileSize / 48) * 0.72,
        duration: 200,
        ease: 'Quad.easeIn',
      });
    }

    if (this.playerReflection) {
      this.tweens.add({
        targets: this.playerReflection,
        y: doorwayTargetY + this.tileSize * 0.12,
        alpha: 0,
        scale: (this.tileSize / 48) * 0.5,
        duration: 200,
        ease: 'Quad.easeIn',
        onComplete: () => {
          // Camera icy flash & punch zoom
          this.cameras.main.flash(200, 56, 189, 248);

          // Update HUD
          const stageStr = this.stage < 10 ? `0${this.stage}` : `${this.stage}`;
          if (this.stageTitleText) {
            this.stageTitleText.setText(`NARROW PATH NORTH • STAGE ${stageStr}`);
          }

          // Reset position to bottom row middle column (4, 8) facing UP
          this.playerCoord = { col: START_COL, row: START_ROW };
          this.updateFacingTexture('UP');

          const spawnPos = gridToWorld(
            START_COL,
            START_ROW,
            this.gridOriginX,
            this.gridOriginY,
            this.tileSize
          );

          const baseScale = (this.tileSize / 48) * 0.95;

          if (this.playerSprite) {
            this.playerSprite.setPosition(spawnPos.x, spawnPos.y + this.tileSize * 0.45);
            this.playerSprite.setAlpha(0);
            this.playerSprite.setScale(baseScale);

            this.tweens.add({
              targets: this.playerSprite,
              y: spawnPos.y,
              alpha: 1,
              duration: 190,
              ease: 'Back.easeOut',
              onComplete: () => {
                this.isTransitioning = false;
              },
            });
          } else {
            this.isTransitioning = false;
          }

          if (this.playerReflection) {
            this.playerReflection.setPosition(spawnPos.x, spawnPos.y + this.tileSize * 0.75);
            this.playerReflection.setAlpha(0);
            this.playerReflection.setScale(baseScale, baseScale * 0.65);

            this.tweens.add({
              targets: this.playerReflection,
              y: spawnPos.y + this.tileSize * 0.28,
              alpha: 0.28,
              duration: 190,
              ease: 'Back.easeOut',
            });
          }
        },
      });
    } else {
      this.isTransitioning = false;
    }
  }

  private updateLayout(width: number, height: number): void {
    this.cameras.resize(width, height);

    // Calculate maximum available space for 9x9 grid + back wall + front cliff
    const hudReservedHeight = 110;
    const controlsReservedHeight = height < 600 ? 76 : 100;
    const availableWidth = width - 24;
    // Extra vertical buffer for 3D wall above and cliff below
    const availableHeight = height - hudReservedHeight - controlsReservedHeight;

    const computedTile = Math.floor(
      Math.min(availableWidth / GRID_COLS, availableHeight / (GRID_ROWS + 2.2))
    );

    // Crisp tile boundaries
    this.tileSize = Math.max(24, Math.min(54, computedTile));

    const totalGridWidth = this.tileSize * GRID_COLS;
    const totalGridHeight = this.tileSize * GRID_ROWS;

    this.gridOriginX = Math.round((width - totalGridWidth) / 2);
    // Position grid to allow ample space for the northern back wall above row 0
    this.gridOriginY = Math.round(hudReservedHeight * 0.8 + this.tileSize * 1.15);

    // 1. Draw Monolithic Glacial Base Slab Pedestal (Depth 1)
    if (this.slabGfx) {
      this.slabGfx.clear();
      // Cavern shadow behind diorama
      this.slabGfx.fillStyle(0x010308, 0.85);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX - 8,
        this.gridOriginY - this.tileSize * 0.95,
        totalGridWidth + 16,
        totalGridHeight + this.tileSize * 1.6,
        14
      );

      // Deep frozen bedrock core
      this.slabGfx.fillStyle(0x051322, 0.98);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX - 6,
        this.gridOriginY - this.tileSize * 0.9,
        totalGridWidth + 12,
        totalGridHeight + this.tileSize * 1.5,
        12
      );
    }

    const tileScale = this.tileSize / 64;

    // 2. Position Northern Retaining Wall & Portal
    let wallIndex = 0;
    for (let c = 0; c < GRID_COLS; c++) {
      const colX = this.gridOriginX + (c + 0.5) * this.tileSize;
      const wallY = this.gridOriginY - this.tileSize * 0.5;

      if (c === DOOR_COL) {
        // Position Recessed Tunnel Interior Chamber (Depth 2)
        if (this.tunnelInterior) {
          this.tunnelInterior.setPosition(colX, wallY - this.tileSize * 0.08);
          this.tunnelInterior.setScale(tileScale * 1.15, tileScale * 1.15);
        }
        if (this.tunnelGlow) {
          this.tunnelGlow.setPosition(colX, wallY - this.tileSize * 0.08);
          this.tunnelGlow.setRadius(this.tileSize * 0.5);
        }
        // Position Front Arch Lintel (Depth 12 - In FRONT of player)
        // Flush with the wall segments so the top snowline is unbroken!
        if (this.tunnelLintel) {
          this.tunnelLintel.setPosition(colX, wallY);
          this.tunnelLintel.setScale(tileScale * 1.15, tileScale);
        }
      } else {
        // Position stone wall segment / corner buttress tower
        const wallSeg = this.wallSprites[wallIndex];
        if (wallSeg) {
          wallSeg.setPosition(colX, wallY);
          wallSeg.setScale(tileScale);
          wallIndex++;
        }
      }
    }

    // 3. Position 3D Front Cliff Face with Icicles below row 8
    const cliffY = this.gridOriginY + totalGridHeight + this.tileSize * 0.28;
    for (let c = 0; c < GRID_COLS; c++) {
      const cliff = this.cliffSprites[c];
      if (cliff) {
        const colX = this.gridOriginX + (c + 0.5) * this.tileSize;
        cliff.setPosition(colX, cliffY);
        cliff.setScale(tileScale);
      }
    }

    // 4. Update Specular Sheen Mask & Sweep Animation
    if (this.sheenMaskGfx) {
      this.sheenMaskGfx.clear();
      this.sheenMaskGfx.fillStyle(0xffffff, 1);
      this.sheenMaskGfx.fillRoundedRect(
        this.gridOriginX,
        this.gridOriginY,
        totalGridWidth,
        totalGridHeight,
        4
      );
    }

    if (this.sheenSprite) {
      this.tweens.killTweensOf(this.sheenSprite);
      this.sheenSprite.setPosition(this.gridOriginX - 100, this.gridOriginY - 100);
      this.tweens.add({
        targets: this.sheenSprite,
        x: { from: this.gridOriginX - 120, to: this.gridOriginX + totalGridWidth + 140 },
        y: { from: this.gridOriginY - 120, to: this.gridOriginY + totalGridHeight + 140 },
        duration: 2200,
        repeatDelay: 3200,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // 5. Position and scale 9x9 tiles (Depth 3)
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tile = this.tileSprites[r]?.[c];
        if (tile) {
          const worldPos = gridToWorld(
            c,
            r,
            this.gridOriginX,
            this.gridOriginY,
            this.tileSize
          );
          tile.setPosition(worldPos.x, worldPos.y);
          tile.setScale(tileScale);
        }
      }
    }

    // 6. Position Exit Threshold Glyph on tile (4, 0)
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

    // 7. Position Player & Mirror Reflection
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

    // 8. HUD Position
    if (this.hudContainer) {
      this.hudContainer.setPosition(width / 2, 38);
    }

    // 9. Position Minimalist D-Pad
    if (this.dpadContainer) {
      const dpadY = Math.min(
        height - 44,
        cliffY + this.tileSize * 0.75
      );
      this.dpadContainer.setPosition(width / 2, dpadY);
      const dpadScale = Math.min(1, width / 440);
      this.dpadContainer.setScale(dpadScale);
    }
  }
}
