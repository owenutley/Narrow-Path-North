import { Scene, GameObjects, Geom } from 'phaser';

export class MainMenu extends Scene {
  private background: GameObjects.Image | null = null;
  private logo: GameObjects.Image | null = null;
  private title: GameObjects.Text | null = null;
  private subtitle: GameObjects.Text | null = null;
  private playButton: GameObjects.Container | null = null;

  constructor() {
    super('MainMenu');
  }

  init(): void {
    this.background = null;
    this.logo = null;
    this.title = null;
    this.subtitle = null;
    this.playButton = null;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(0x060a12);

    this.refreshLayout();

    this.scale.on('resize', () => this.refreshLayout());
  }

  private refreshLayout(): void {
    const { width, height } = this.scale;

    this.cameras.resize(width, height);

    // Background
    if (!this.background) {
      if (this.textures.exists('background')) {
        this.background = this.add.image(0, 0, 'background').setOrigin(0).setAlpha(0.25);
      }
    }
    if (this.background) {
      this.background.setDisplaySize(width, height);
    }

    const scaleFactor = Math.min(Math.min(width / 1024, height / 768), 1);

    // Logo
    if (!this.logo && this.textures.exists('logo')) {
      this.logo = this.add.image(width / 2, height * 0.28, 'logo');
    }
    if (this.logo) {
      this.logo.setPosition(width / 2, height * 0.28).setScale(scaleFactor * 0.8);
    }

    // Title
    if (!this.title) {
      this.title = this.add
        .text(width / 2, height * 0.44, 'NARROW PATH NORTH', {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '44px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#0284c7',
          strokeThickness: 4,
          align: 'center',
        })
        .setOrigin(0.5);
    } else {
      this.title.setPosition(width / 2, height * 0.44).setScale(scaleFactor);
    }

    // Subtitle
    if (!this.subtitle) {
      this.subtitle = this.add
        .text(width / 2, height * 0.52, 'Tactical Alpine Expedition', {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '18px',
          color: '#38bdf8',
          letterSpacing: 2,
          align: 'center',
        })
        .setOrigin(0.5);
    } else {
      this.subtitle.setPosition(width / 2, height * 0.52).setScale(scaleFactor);
    }

    // Play Button Container
    if (!this.playButton) {
      const btnBg = this.add.graphics();
      btnBg.fillStyle(0x0284c7, 1);
      btnBg.fillRoundedRect(-120, -25, 240, 50, 12);
      btnBg.lineStyle(2, 0x38bdf8, 1);
      btnBg.strokeRoundedRect(-120, -25, 240, 50, 12);

      const btnText = this.add
        .text(0, 0, 'START EXPEDITION', {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const hitArea = new Geom.Rectangle(-120, -25, 240, 50);

      this.playButton = this.add.container(width / 2, height * 0.68, [btnBg, btnText]);
      this.playButton.setSize(240, 50);
      this.playButton.setInteractive(hitArea, Geom.Rectangle.Contains);

      this.playButton.on('pointerover', () => {
        btnBg.clear();
        btnBg.fillStyle(0x0369a1, 1);
        btnBg.fillRoundedRect(-120, -25, 240, 50, 12);
        btnBg.lineStyle(2, 0x7dd3fc, 1);
        btnBg.strokeRoundedRect(-120, -25, 240, 50, 12);
      });

      this.playButton.on('pointerout', () => {
        btnBg.clear();
        btnBg.fillStyle(0x0284c7, 1);
        btnBg.fillRoundedRect(-120, -25, 240, 50, 12);
        btnBg.lineStyle(2, 0x38bdf8, 1);
        btnBg.strokeRoundedRect(-120, -25, 240, 50, 12);
      });

      this.playButton.on('pointerdown', () => {
        this.scene.start('Game');
      });
    } else {
      this.playButton.setPosition(width / 2, height * 0.68).setScale(scaleFactor);
    }
  }
}

