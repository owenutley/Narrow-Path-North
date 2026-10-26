import { Scene } from 'phaser';

export class Preloader extends Scene {
  constructor() {
    super('Preloader');
  }

  init(): void {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor(0x060a12);

    const progressBox = this.add.graphics();
    const progressBar = this.add.graphics();

    progressBox.fillStyle(0x0f172a, 0.85);
    progressBox.fillRoundedRect(width / 2 - 160, height / 2 - 12, 320, 24, 8);
    progressBox.lineStyle(1, 0x38bdf8, 0.4);
    progressBox.strokeRoundedRect(width / 2 - 160, height / 2 - 12, 320, 24, 8);

    const loadingText = this.add
      .text(width / 2, height / 2 - 32, 'LOADING EXPEDITION...', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '14px',
        color: '#38bdf8',
        align: 'center',
      })
      .setOrigin(0.5);

    this.load.on('progress', (progress: number) => {
      progressBar.clear();
      progressBar.fillStyle(0x38bdf8, 1);
      progressBar.fillRoundedRect(width / 2 - 156, height / 2 - 8, 312 * progress, 16, 6);
      loadingText.setText(`LOADING EXPEDITION... ${Math.round(progress * 100)}%`);
    });
  }

  preload(): void {
    this.load.image('logo', 'assets/logo.png');
    this.load.image('background', 'assets/bg.png');
  }

  create(): void {
    this.scene.start('MainMenu');
  }
}

