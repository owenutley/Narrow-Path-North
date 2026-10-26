import { Scene, GameObjects, Structs } from 'phaser';

export class GameOver extends Scene {
  private background: GameObjects.Image | null = null;
  private gameOverText: GameObjects.Text | null = null;
  private retryText: GameObjects.Text | null = null;

  constructor() {
    super('GameOver');
  }

  init(): void {
    this.background = null;
    this.gameOverText = null;
    this.retryText = null;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(0x060a12);

    if (this.textures.exists('background')) {
      this.background = this.add.image(0, 0, 'background').setOrigin(0).setAlpha(0.15);
    }

    this.gameOverText = this.add
      .text(0, 0, 'EXPEDITION LOST', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#f87171',
        stroke: '#7f1d1d',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5);

    this.retryText = this.add
      .text(0, 0, 'Click or tap anywhere to regroup at base', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '18px',
        color: '#94a3b8',
        align: 'center',
      })
      .setOrigin(0.5);

    this.updateLayout(this.scale.width, this.scale.height);

    this.scale.on('resize', (gameSize: Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    });

    this.input.once('pointerdown', () => {
      this.scene.start('MainMenu');
    });
  }

  private updateLayout(width: number, height: number): void {
    this.cameras.resize(width, height);

    if (this.background) {
      this.background.setDisplaySize(width, height);
    }

    const scaleFactor = Math.min(Math.min(width / 1024, height / 768), 1);

    if (this.gameOverText) {
      this.gameOverText.setPosition(width / 2, height * 0.45).setScale(scaleFactor);
    }

    if (this.retryText) {
      this.retryText.setPosition(width / 2, height * 0.55).setScale(scaleFactor);
    }
  }
}

