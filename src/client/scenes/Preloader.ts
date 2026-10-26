import { Scene } from 'phaser';

export class Preloader extends Scene {
  constructor() {
    super('Preloader');
  }

  init(): void {
    const { width, height } = this.scale;
    const progressBox = this.add.graphics();
    const progressBar = this.add.graphics();

    progressBox.fillStyle(0x060a12, 0.85);
    progressBox.fillRoundedRect(width / 2 - 150, height / 2 - 10, 300, 20, 8);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x38bdf8, 1);
      progressBar.fillRoundedRect(width / 2 - 146, height / 2 - 6, 292 * value, 12, 6);
    });
  }

  preload(): void {
    // Generate reusable visual elements programmatically
    const gfx = this.make.graphics({ x: 0, y: 0 });

    // Snowflake particle
    gfx.clear();
    gfx.fillStyle(0xffffff, 0.9);
    gfx.fillCircle(4, 4, 3);
    gfx.generateTexture('snowflake', 8, 8);

    // Glowing node ring
    gfx.clear();
    gfx.lineStyle(3, 0x38bdf8, 0.9);
    gfx.strokeCircle(24, 24, 20);
    gfx.fillStyle(0x0284c7, 0.35);
    gfx.fillCircle(24, 24, 18);
    gfx.generateTexture('node_ring', 48, 48);

    // Neutral node ring
    gfx.clear();
    gfx.lineStyle(3, 0x94a3b8, 0.8);
    gfx.strokeCircle(24, 24, 20);
    gfx.fillStyle(0x334155, 0.4);
    gfx.fillCircle(24, 24, 18);
    gfx.generateTexture('node_neutral', 48, 48);

    // Enemy node ring
    gfx.clear();
    gfx.lineStyle(3, 0xef4444, 0.9);
    gfx.strokeCircle(24, 24, 20);
    gfx.fillStyle(0xb91c1c, 0.35);
    gfx.fillCircle(24, 24, 18);
    gfx.generateTexture('node_enemy', 48, 48);

    // Unit particle
    gfx.clear();
    gfx.fillStyle(0x38bdf8, 1);
    gfx.fillCircle(6, 6, 5);
    gfx.lineStyle(1.5, 0xffffff, 0.8);
    gfx.strokeCircle(6, 6, 5);
    gfx.generateTexture('unit_dot', 12, 12);
  }

  create(): void {
    this.scene.start('MainMenu');
  }
}
