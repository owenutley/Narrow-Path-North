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
  private stage: number = 1;
  private isMoving: boolean = false;
  private isTransitioning: boolean = false;

  private tileSize: number = 48;
  private gridOriginX: number = 0;
  private gridOriginY: number = 0;

  // Visual Game Objects
  private gridContainer: GameObjects.Container | null = null;
  private tileSprites: GameObjects.Image[][] = [];
  private doorwayImage: GameObjects.Image | null = null;
  private doorwayGlow: GameObjects.Arc | null = null;
  private playerSprite: GameObjects.Image | null = null;

  // HUD Elements
  private stageBadgeText: GameObjects.Text | null = null;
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
    this.stage = 1;
    this.isMoving = false;
    this.isTransitioning = false;
    this.tileSprites = [];
    this.gridContainer = null;
    this.doorwayImage = null;
    this.doorwayGlow = null;
    this.playerSprite = null;
    this.stageBadgeText = null;
    this.hintText = null;
    this.dpadContainer = null;
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(0x060a12);

    // 1. Ambient Arctic Snow
    if (this.textures.exists('snowflake')) {
      this.add.particles(0, 0, 'snowflake', {
        x: { min: -50, max: 2000 },
        y: -10,
        lifespan: 6000,
        speedY: { min: 30, max: 80 },
        speedX: { min: -10, max: 10 },
        scale: { min: 0.3, max: 0.8 },
        alpha: { start: 0.6, end: 0.1 },
      });
    }

    // 2. HUD Elements
    this.createHud();

    // 3. Grid Container & Tiles
    this.createGrid();

    // 4. Doorway Arch & Portal Glow
    this.createDoorway();

    // 5. Player Sprite
    this.createPlayer();

    // 6. Mobile On-Screen Controls
    this.createMobileControls();

    // 7. Input Setup
    this.setupInput();

    // 8. Responsive Layout
    this.updateLayout(width, height);
    this.scale.on('resize', (gameSize: Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    });
  }

  private createHud(): void {
    this.stageBadgeText = this.add
      .text(0, 0, `STAGE ${this.stage} • THE NORTHERN PASS`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#38bdf8',
        backgroundColor: '#0f172a',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5);

    this.hintText = this.add
      .text(0, 0, 'Reach the northern gate • Use Arrow Keys, W/A/S/D or Swipe', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);
  }

  private createGrid(): void {
    this.gridContainer = this.add.container(0, 0);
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

  private createDoorway(): void {
    this.doorwayGlow = this.add.circle(0, 0, 24, 0x38bdf8, 0.45);
    this.doorwayImage = this.add.image(0, 0, 'doorway_arch');

    // Subtle pulsing portal animation
    this.tweens.add({
      targets: this.doorwayGlow,
      alpha: { from: 0.3, to: 0.75 },
      scale: { from: 0.9, to: 1.15 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createPlayer(): void {
    this.playerSprite = this.add.image(0, 0, 'player_avatar');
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
      const bg = this.add.circle(relX, relY, 22, 0x0f2742, 0.75);
      bg.setStrokeStyle(1.5, 0x38bdf8, 0.6);

      const text = this.add
        .text(relX, relY, label, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const btnContainer = this.add.container(0, 0, [bg, text]);
      btnContainer.setSize(44, 44);
      btnContainer.setInteractive(
        new Geom.Circle(relX, relY, 22),
        Geom.Circle.Contains
      );

      btnContainer.on('pointerdown', () => {
        bg.setFillStyle(0x0284c7, 0.9);
        this.handleMove(direction);
      });

      btnContainer.on('pointerup', () => {
        bg.setFillStyle(0x0f2742, 0.75);
      });

      btnContainer.on('pointerout', () => {
        bg.setFillStyle(0x0f2742, 0.75);
      });

      return btnContainer;
    };

    const upBtn = makeButton(0, -32, '▲', 'UP');
    const downBtn = makeButton(0, 32, '▼', 'DOWN');
    const leftBtn = makeButton(-44, 0, '◀', 'LEFT');
    const rightBtn = makeButton(44, 0, '▶', 'RIGHT');

    this.dpadContainer.add([upBtn, downBtn, leftBtn, rightBtn]);
    this.dpadContainer.setDepth(15);
  }

  private setupInput(): void {
    // Keyboard Input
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

      if (distance >= 28) {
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

    const result = calculateMove(this.playerCoord, direction);

    if (!result.valid) {
      // Small blocked bounce feedback
      this.playBlockedBump(direction);
      return;
    }

    if (result.isExit) {
      // Reached the northern doorway -> advance to next stage
      this.advanceStage();
      return;
    }

    // Standard valid grid move
    this.isMoving = true;
    this.playerCoord = result.nextCoord;

    const targetPos = gridToWorld(
      this.playerCoord.col,
      this.playerCoord.row,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    if (this.playerSprite) {
      this.tweens.add({
        targets: this.playerSprite,
        x: targetPos.x,
        y: targetPos.y,
        duration: 120,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.isMoving = false;
        },
      });
    } else {
      this.isMoving = false;
    }
  }

  private playBlockedBump(direction: Direction): void {
    if (!this.playerSprite) return;

    let nudgeX = 0;
    let nudgeY = 0;
    const amount = this.tileSize * 0.16;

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
      duration: 55,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private advanceStage(): void {
    this.isTransitioning = true;
    this.stage += 1;

    // 1. Move player upward through the open doorway
    const doorwayPos = gridToWorld(
      DOOR_COL,
      DOOR_ROW - 0.7,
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
        duration: 160,
        ease: 'Quad.easeIn',
        onComplete: () => {
          // 2. Camera icy flash
          this.cameras.main.flash(220, 56, 189, 248);

          // 3. Update HUD text
          if (this.stageBadgeText) {
            this.stageBadgeText.setText(`STAGE ${this.stage} • THE NORTHERN PASS`);
          }

          // 4. Reposition player at bottom middle (col: START_COL, row: START_ROW)
          this.playerCoord = { col: START_COL, row: START_ROW };

          const spawnPos = gridToWorld(
            START_COL,
            START_ROW,
            this.gridOriginX,
            this.gridOriginY,
            this.tileSize
          );

          if (this.playerSprite) {
            this.playerSprite.setPosition(spawnPos.x, spawnPos.y + this.tileSize * 0.5);
            this.playerSprite.setAlpha(0);

            // 5. Enter stage smoothly
            this.tweens.add({
              targets: this.playerSprite,
              y: spawnPos.y,
              alpha: 1,
              duration: 180,
              ease: 'Back.easeOut',
              onComplete: () => {
                this.isTransitioning = false;
              },
            });
          } else {
            this.isTransitioning = false;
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
    const hudReservedHeight = 120;
    const controlsReservedHeight = height < 600 ? 90 : 120;
    const availableWidth = width - 32;
    const availableHeight = height - hudReservedHeight - controlsReservedHeight;

    const computedTile = Math.floor(
      Math.min(availableWidth / GRID_COLS, availableHeight / (GRID_ROWS + 1))
    );

    // Keep tiles crisp and well-proportioned
    this.tileSize = Math.max(26, Math.min(60, computedTile));

    const totalGridWidth = this.tileSize * GRID_COLS;
    const totalGridHeight = this.tileSize * GRID_ROWS;

    this.gridOriginX = Math.round((width - totalGridWidth) / 2);
    this.gridOriginY = Math.round(hudReservedHeight * 0.7);

    // Update Stage Badge & Hint positions
    if (this.stageBadgeText) {
      this.stageBadgeText.setPosition(width / 2, 34);
    }
    if (this.hintText) {
      this.hintText.setPosition(width / 2, 68);
    }

    // Position and scale tiles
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

    // Position Doorway at (DOOR_COL, DOOR_ROW)
    const doorWorld = gridToWorld(
      DOOR_COL,
      DOOR_ROW,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    if (this.doorwayImage) {
      this.doorwayImage.setPosition(doorWorld.x, doorWorld.y - this.tileSize * 0.12);
      this.doorwayImage.setScale(tileScale * 0.95);
      this.doorwayImage.setDepth(2);
    }

    if (this.doorwayGlow) {
      this.doorwayGlow.setPosition(doorWorld.x, doorWorld.y - this.tileSize * 0.12);
      this.doorwayGlow.setRadius(this.tileSize * 0.45);
      this.doorwayGlow.setDepth(1);
    }

    // Position Player
    const playerWorld = gridToWorld(
      this.playerCoord.col,
      this.playerCoord.row,
      this.gridOriginX,
      this.gridOriginY,
      this.tileSize
    );

    if (this.playerSprite) {
      this.playerSprite.setPosition(playerWorld.x, playerWorld.y);
      this.playerSprite.setScale(tileScale * 0.88);
    }

    // Position On-screen D-Pad below the grid
    if (this.dpadContainer) {
      const dpadY = Math.min(
        height - 50,
        this.gridOriginY + totalGridHeight + 52
      );
      this.dpadContainer.setPosition(width / 2, dpadY);

      // Hide or show based on screen size: always interactive, scaled nicely
      const dpadScale = Math.min(1, width / 450);
      this.dpadContainer.setScale(dpadScale);
    }
  }
}
