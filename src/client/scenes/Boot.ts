import { Scene } from 'phaser';

export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    // Boot scene can load minimal assets if needed
  }

  create(): void {
    const gfx = this.make.graphics({ x: 0, y: 0 });

    // 1. Ice Floor Tile (64x64)
    if (!this.textures.exists('ice_tile')) {
      gfx.clear();
      gfx.fillStyle(0x0e2439, 0.95);
      gfx.fillRoundedRect(1, 1, 62, 62, 4);

      gfx.fillStyle(0x38bdf8, 0.15);
      gfx.fillTriangle(2, 2, 62, 2, 2, 62);

      gfx.lineStyle(1.5, 0x38bdf8, 0.45);
      gfx.strokeRoundedRect(1, 1, 62, 62, 4);

      gfx.lineStyle(1, 0x7dd3fc, 0.25);
      gfx.lineBetween(8, 20, 24, 28);
      gfx.lineBetween(24, 28, 38, 22);
      gfx.generateTexture('ice_tile', 64, 64);
    }

    // 2. Doorway Arch (64x64)
    if (!this.textures.exists('doorway_arch')) {
      gfx.clear();
      gfx.fillStyle(0x1e293b, 1);
      gfx.fillRoundedRect(6, 4, 52, 56, 8);

      gfx.fillStyle(0x0284c7, 0.4);
      gfx.fillRoundedRect(14, 12, 36, 48, 6);

      gfx.fillStyle(0x38bdf8, 0.7);
      gfx.fillRoundedRect(18, 16, 28, 44, 4);

      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillRoundedRect(24, 20, 16, 40, 3);

      gfx.lineStyle(2, 0x7dd3fc, 0.9);
      gfx.strokeRoundedRect(6, 4, 52, 56, 8);
      gfx.generateTexture('doorway_arch', 64, 64);
    }

    // 3. Player Avatar (48x48)
    if (!this.textures.exists('player_avatar')) {
      gfx.clear();
      gfx.fillStyle(0x000000, 0.4);
      gfx.fillEllipse(24, 42, 26, 10);

      gfx.fillStyle(0x0369a1, 1);
      gfx.fillCircle(24, 26, 15);

      gfx.fillStyle(0xe2e8f0, 1);
      gfx.fillCircle(24, 18, 10);

      gfx.fillStyle(0x0f172a, 1);
      gfx.fillCircle(24, 19, 6);

      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(22, 19, 1.5);
      gfx.fillCircle(26, 19, 1.5);

      gfx.fillStyle(0xf59e0b, 1);
      gfx.fillCircle(24, 28, 3.5);
      gfx.generateTexture('player_avatar', 48, 48);
    }

    // 4. Snowflake (8x8)
    if (!this.textures.exists('snowflake')) {
      gfx.clear();
      gfx.fillStyle(0xffffff, 0.85);
      gfx.fillCircle(4, 4, 3);
      gfx.generateTexture('snowflake', 8, 8);
    }

    gfx.destroy();

    this.scene.start('Preloader');
  }
}

