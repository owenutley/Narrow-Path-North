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

export class Game extends Scene {
  private playerCoord: GridCoord = { col: START_COL, row: START_ROW };
  private playerFacing: Direction = 'UP';
  private stage: number = 1;
  private isMoving: boolean = false;
  private isTransitioning: boolean = false;

  private tileSize: number = 48;
  private gridOriginX: number = 0;
  private gridOriginY: number = 0;

  // Visual Game Objects
  private slabGfx: GameObjects.Graphics | null = null;
  private gridContainer: GameObjects.Container | null = null;
  private tileSprites: GameObjects.Image[][] = [];
  private sheenSprite: GameObjects.Image | null = null;
  private sheenMaskGfx: GameObjects.Graphics | null = null;
  private exitGlyph: GameObjects.Image | null = null;
  private doorwayImage: GameObjects.Image | null = null;
  private doorwayGlow: GameObjects.Arc | null = null;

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

    this.slabGfx = null;
    this.gridContainer = null;
    this.tileSprites = [];
    this.sheenSprite = null;
    this.sheenMaskGfx = null;
    this.exitGlyph = null;
    this.doorwayImage = null;
    this.doorwayGlow = null;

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

    // 1. Ambient Arctic Snow
    if (this.textures.exists('snowflake')) {
      this.add.particles(0, 0, 'snowflake', {
        x: { min: -50, max: 2000 },
        y: -10,
        lifespan: 6000,
        speedY: { min: 25, max: 70 },
        speedX: { min: -12, max: 12 },
        scale: { min: 0.3, max: 0.8 },
        alpha: { start: 0.5, end: 0.05 },
      });
    }

    // 2. Monolithic Pedestal Slab Graphics
    this.slabGfx = this.add.graphics();
    this.slabGfx.setDepth(0);

    // 3. Grid Container & Glassy Tiles
    this.createGrid();

    // 4. Dynamic Specular Light Sweep Overlay
    this.createSpecularSheen();

    // 5. Doorway Arch, Portal Glow & Exit Glyph
    this.createDoorway();

    // 6. Kinetic Skid Particle Spray
    this.createSkidEmitter();

    // 7. Player Sprite & Mirror Reflection
    this.createPlayer();

    // 8. Minimalist HUD
    this.createHud();

    // 9. Mobile On-Screen Controls
    this.createMobileControls();

    // 10. Input Listeners
    this.setupInput();

    // 11. Initial Layout
    this.updateLayout(width, height);
    this.scale.on('resize', (gameSize: Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    });
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0);
    this.hudContainer.setDepth(25);

    // Stage Title
    this.stageTitleText = this.add
      .text(0, -12, `NARROW PATH NORTH • STAGE 01`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#f8fafc',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    // Subtitle
    this.stageSubtitleText = this.add
      .text(0, 10, 'GLACIAL PASSAGE', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '11px',
        color: '#38bdf8',
        letterSpacing: 4,
      })
      .setOrigin(0.5);

    // Minimalist Hint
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

  private createGrid(): void {
    this.gridContainer = this.add.container(0, 0);
    this.gridContainer.setDepth(1);
    this.tileSprites = [];

    for (let r = 0; r < GRID_ROWS; r++) {
      const rowArr: GameObjects.Image[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        const tile = this.add.image(0, 0, 'ice_tile');
        this.gridContainer.add(tile);
        rowArr.push(tile);
      }
      this.tileSprites.push(rowArr);
    }
  }

  private createSpecularSheen(): void {
    if (this.textures.exists('sheen_band')) {
      this.sheenSprite = this.add.image(0, 0, 'sheen_band');
      this.sheenSprite.setDepth(4);
      this.sheenSprite.setRotation(-0.6);
      this.sheenSprite.setAlpha(0.28);
      this.sheenSprite.setBlendMode('ADD');

      this.sheenMaskGfx = this.make.graphics({ x: 0, y: 0 });
      const mask = this.sheenMaskGfx.createGeometryMask();
      this.sheenSprite.setMask(mask);
    }
  }

  private createDoorway(): void {
    // Portal aura
    this.doorwayGlow = this.add.circle(0, 0, 24, 0x38bdf8, 0.4);
    this.doorwayGlow.setDepth(2);

    // Archway frame
    this.doorwayImage = this.add.image(0, 0, 'doorway_arch');
    this.doorwayImage.setDepth(3);

    // Floor Exit Glyph on tile (4, 0)
    this.exitGlyph = this.add.image(0, 0, 'exit_glyph');
    this.exitGlyph.setDepth(2);
    this.exitGlyph.setAlpha(0.7);

    // Glowing portal pulsing animation
    this.tweens.add({
      targets: this.doorwayGlow,
      alpha: { from: 0.25, to: 0.65 },
      scale: { from: 0.9, to: 1.2 },
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Exit chevron floating animation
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

    // 1. Real-time Inverted Mirror Reflection on the Ice Floor
    this.playerReflection = this.add.image(0, 0, 'wanderer_up');
    this.playerReflection.setDepth(9);
    this.playerReflection.setTint(0x7dd3fc);
    this.playerReflection.setAlpha(0.28);
    this.playerReflection.setFlipY(true);

    // 2. Main Player Sprite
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

  private createMobileControls(): void {
    this.dpadContainer = this.add.container(0, 0);

    const makeButton = (
      relX: number,
      relY: number,
      label: string,
      direction: Direction
    ): GameObjects.Container => {
      const bg = this.add.circle(relX, relY, 20, 0x071a2e, 0.4);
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
        bg.setFillStyle(0x071a2e, 0.4);
        bg.setStrokeStyle(1.5, 0x38bdf8, 0.35);
      });

      btnContainer.on('pointerout', () => {
        bg.setFillStyle(0x071a2e, 0.4);
        bg.setStrokeStyle(1.5, 0x38bdf8, 0.35);
      });

      return btnContainer;
    };

    const upBtn = makeButton(0, -30, '▲', 'UP');
    const downBtn = makeButton(0, 30, '▼', 'DOWN');
    const leftBtn = makeButton(-40, 0, '◀', 'LEFT');
    const rightBtn = makeButton(40, 0, '▶', 'RIGHT');

    this.dpadContainer.add([upBtn, downBtn, leftBtn, rightBtn]);
    this.dpadContainer.setDepth(20);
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
    if (this.isMoving || this.isTransitioning) {
      return;
    }

    // 1. Update facing direction textures
    this.updateFacingTexture(direction);

    const result = calculateMove(this.playerCoord, direction);

    if (!result.valid) {
      this.playBlockedBump(direction);
      return;
    }

    if (result.isExit) {
      this.advanceStage();
      return;
    }

    // 2. Kinetic Skid Particle Spray
    this.triggerSkidSpray(direction);

    // 3. Carved Ice Skate Groove
    this.spawnSkateGroove(this.playerCoord.col, this.playerCoord.row, direction);

    // 4. Update coordinates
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

    // Subtle momentum tilt on slippery ice
    let tiltAngle = 0;
    if (direction === 'LEFT') tiltAngle = -5;
    else if (direction === 'RIGHT') tiltAngle = 5;

    // Tween Main Player
    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        x: targetPos.x,
        y: targetPos.y,
        scaleX: stretchX,
        scaleY: stretchY,
        angle: tiltAngle,
        duration: 110,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (this.playerSprite) {
            this.tweens.add({
              targets: this.playerSprite,
              scaleX: baseScale,
              scaleY: baseScale,
              angle: 0,
              duration: 70,
              ease: 'Back.easeOut',
              onComplete: () => {
                this.isMoving = false;
              },
            });
          } else {
            this.isMoving = false;
          }
        },
      });
    }

    // Tween Mirror Reflection in Parallel
    if (this.playerReflection) {
      const reflectionTargetY = targetPos.y + this.tileSize * 0.28;
      this.tweens.add({
        targets: this.playerReflection,
        x: targetPos.x,
        y: reflectionTargetY,
        scaleX: stretchX,
        scaleY: stretchY * 0.65,
        angle: -tiltAngle * 0.5,
        duration: 110,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (this.playerReflection) {
            this.tweens.add({
              targets: this.playerReflection,
              scaleX: baseScale,
              scaleY: baseScale * 0.65,
              angle: 0,
              duration: 70,
              ease: 'Back.easeOut',
            });
          }
        },
      });
    }

    if (!this.playerSprite && !this.playerReflection) {
      this.isMoving = false;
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
    groove.setDepth(2);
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
    this.stage += 1;

    // 1. Walk upward into the northern portal
    const doorwayPos = gridToWorld(
      DOOR_COL,
      DOOR_ROW - 0.75,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        x: doorwayPos.x,
        y: doorwayPos.y,
        alpha: 0.1,
        scale: (this.tileSize / 48) * 0.7,
        duration: 160,
        ease: 'Quad.easeIn',
      });
    }

    if (this.playerReflection) {
      this.tweens.add({
        targets: this.playerReflection,
        x: doorwayPos.x,
        y: doorwayPos.y + this.tileSize * 0.15,
        alpha: 0,
        scale: (this.tileSize / 48) * 0.5,
        duration: 160,
        ease: 'Quad.easeIn',
        onComplete: () => {
          // 2. Icy camera flash & punch zoom
          this.cameras.main.flash(200, 56, 189, 248);

          // 3. Update HUD text
          const stageStr = this.stage < 10 ? `0${this.stage}` : `${this.stage}`;
          if (this.stageTitleText) {
            this.stageTitleText.setText(`NARROW PATH NORTH • STAGE ${stageStr}`);
          }

          // 4. Reset position to bottom row middle column (4, 8) facing UP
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
            this.playerSprite.setPosition(spawnPos.x, spawnPos.y + this.tileSize * 0.5);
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
            this.playerReflection.setPosition(spawnPos.x, spawnPos.y + this.tileSize * 0.78);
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

    // Calculate maximum available space for 9x9 grid
    const hudReservedHeight = 110;
    const controlsReservedHeight = height < 600 ? 80 : 110;
    const availableWidth = width - 24;
    const availableHeight = height - hudReservedHeight - controlsReservedHeight;

    const computedTile = Math.floor(
      Math.min(availableWidth / GRID_COLS, availableHeight / (GRID_ROWS + 1))
    );

    // Crisp tile boundaries
    this.tileSize = Math.max(26, Math.min(58, computedTile));

    const totalGridWidth = this.tileSize * GRID_COLS;
    const totalGridHeight = this.tileSize * GRID_ROWS;

    this.gridOriginX = Math.round((width - totalGridWidth) / 2);
    this.gridOriginY = Math.round(hudReservedHeight * 0.8);

    // 1. Draw Monolithic Glacial Slab Pedestal
    if (this.slabGfx) {
      this.slabGfx.clear();
      // Drop shadow
      this.slabGfx.fillStyle(0x02050c, 0.75);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX - 7,
        this.gridOriginY - 5,
        totalGridWidth + 14,
        totalGridHeight + 14,
        14
      );

      // Deep frozen lake pedestal body
      this.slabGfx.fillStyle(0x051322, 0.95);
      this.slabGfx.fillRoundedRect(
        this.gridOriginX - 8,
        this.gridOriginY - 8,
        totalGridWidth + 16,
        totalGridHeight + 16,
        12
      );

      // Frosted ice perimeter border
      this.slabGfx.lineStyle(1.5, 0x38bdf8, 0.4);
      this.slabGfx.strokeRoundedRect(
        this.gridOriginX - 8,
        this.gridOriginY - 8,
        totalGridWidth + 16,
        totalGridHeight + 16,
        12
      );
    }

    // 2. Update Specular Sheen Mask & Sweep Animation
    if (this.sheenMaskGfx) {
      this.sheenMaskGfx.clear();
      this.sheenMaskGfx.fillStyle(0xffffff, 1);
      this.sheenMaskGfx.fillRoundedRect(
        this.gridOriginX,
        this.gridOriginY,
        totalGridWidth,
        totalGridHeight,
        6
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

    // 3. HUD Position
    if (this.hudContainer) {
      this.hudContainer.setPosition(width / 2, 40);
    }

    // 4. Position and scale 9x9 tiles
    const tileScale = this.tileSize / 64;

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

    // 5. Position Doorway & Exit Glyph at (DOOR_COL, DOOR_ROW)
    const doorWorld = gridToWorld(
      DOOR_COL,
      DOOR_ROW,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    if (this.doorwayImage) {
      this.doorwayImage.setPosition(doorWorld.x, doorWorld.y - this.tileSize * 0.14);
      this.doorwayImage.setScale(tileScale * 0.95);
    }

    if (this.doorwayGlow) {
      this.doorwayGlow.setPosition(doorWorld.x, doorWorld.y - this.tileSize * 0.14);
      this.doorwayGlow.setRadius(this.tileSize * 0.45);
    }

    if (this.exitGlyph) {
      this.exitGlyph.setPosition(doorWorld.x, doorWorld.y);
      this.exitGlyph.setScale(tileScale * 0.75);
    }

    // 6. Position Player & Mirror Reflection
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

    // 7. Position Minimalist D-Pad
    if (this.dpadContainer) {
      const dpadY = Math.min(
        height - 48,
        this.gridOriginY + totalGridHeight + 48
      );
      this.dpadContainer.setPosition(width / 2, dpadY);
      const dpadScale = Math.min(1, width / 440);
      this.dpadContainer.setScale(dpadScale);
    }
  }
}
