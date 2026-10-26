import { Scene } from 'phaser';

export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    // Load castle background art for the menu and game scenes
    this.load.image('castle_bg', '/castle.jpg');
    this.load.on('loaderror', () => {
      console.warn('Notice: Background image fallback active');
    });
  }

  create(): void {
    // Generate reusable visual elements programmatically
    const gfx = this.make.graphics({ x: 0, y: 0 });

    // Snowflake particle
    if (!this.textures.exists('snowflake')) {
      gfx.clear();
      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillCircle(4, 4, 3);
      gfx.generateTexture('snowflake', 8, 8);
    }

    this.scene.start('MainMenu');
  }
}
