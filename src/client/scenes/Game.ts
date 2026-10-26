import { Scene, GameObjects, Structs } from 'phaser';
import {
  isInitResponse,
  isIncrementResponse,
  isDecrementResponse,
} from '../../shared/api';

export class Game extends Scene {
  private count: number = 0;
  private username: string = 'traveler';
  private titleText: GameObjects.Text | null = null;
  private countText: GameObjects.Text | null = null;
  private userText: GameObjects.Text | null = null;
  private incButton: GameObjects.Text | null = null;
  private decButton: GameObjects.Text | null = null;
  private goButton: GameObjects.Text | null = null;
  private bgImage: GameObjects.Image | null = null;

  constructor() {
    super('Game');
  }

  init(): void {
    this.count = 0;
    this.username = 'traveler';
    this.titleText = null;
    this.countText = null;
    this.userText = null;
    this.incButton = null;
    this.decButton = null;
    this.goButton = null;
    this.bgImage = null;
  }

  create(): void {
    this.cameras.main.setBackgroundColor(0x060a12);

    if (this.textures.exists('background')) {
      this.bgImage = this.add.image(512, 384, 'background').setAlpha(0.2);
    }

    this.titleText = this.add
      .text(512, 200, 'EXPEDITION COMMAND', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#38bdf8',
        align: 'center',
      })
      .setOrigin(0.5);

    this.userText = this.add
      .text(512, 240, `Commander: u/${this.username}`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        color: '#94a3b8',
        align: 'center',
      })
      .setOrigin(0.5);

    this.countText = this.add
      .text(512, 310, `Outpost Power: ${this.count}`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#0284c7',
        strokeThickness: 3,
        align: 'center',
      })
      .setOrigin(0.5);

    void this.fetchInitialData();

    const createButton = (
      label: string,
      color: string,
      bgColor: string,
      hoverBg: string,
      onClick: () => void
    ): GameObjects.Text => {
      const btn = this.add
        .text(512, 0, label, {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '22px',
          fontStyle: 'bold',
          color: color,
          backgroundColor: bgColor,
          padding: { x: 24, y: 12 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => btn.setStyle({ backgroundColor: hoverBg }))
        .on('pointerout', () => btn.setStyle({ backgroundColor: bgColor }))
        .on('pointerdown', onClick);
      return btn;
    };

    this.incButton = createButton(
      '+ Increase Outpost Power',
      '#ffffff',
      '#0284c7',
      '#0369a1',
      () => {
        void this.incrementPower();
      }
    );

    this.decButton = createButton(
      '- Decrease Outpost Power',
      '#fca5a5',
      '#7f1d1d',
      '#991b1b',
      () => {
        void this.decrementPower();
      }
    );

    this.goButton = createButton(
      'Abandon Post (Game Over)',
      '#cbd5e1',
      '#1e293b',
      '#334155',
      () => {
        this.scene.start('GameOver');
      }
    );

    this.updateLayout(this.scale.width, this.scale.height);
    this.scale.on('resize', (gameSize: Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    });
  }

  private async fetchInitialData(): Promise<void> {
    try {
      const response = await fetch('/api/init');
      if (!response.ok) return;

      const raw: unknown = await response.json();
      if (isInitResponse(raw)) {
        this.count = raw.count;
        this.username = raw.username;
        this.updateDisplays();
      }
    } catch (error) {
      console.warn('API init fallback active:', error);
    }
  }

  private async incrementPower(): Promise<void> {
    try {
      const response = await fetch('/api/increment', { method: 'POST' });
      if (!response.ok) return;

      const raw: unknown = await response.json();
      if (isIncrementResponse(raw)) {
        this.count = raw.count;
        this.updateDisplays();
      }
    } catch (error) {
      console.warn('Increment request failed:', error);
    }
  }

  private async decrementPower(): Promise<void> {
    try {
      const response = await fetch('/api/decrement', { method: 'POST' });
      if (!response.ok) return;

      const raw: unknown = await response.json();
      if (isDecrementResponse(raw)) {
        this.count = raw.count;
        this.updateDisplays();
      }
    } catch (error) {
      console.warn('Decrement request failed:', error);
    }
  }

  private updateDisplays(): void {
    if (this.countText) {
      this.countText.setText(`Outpost Power: ${this.count}`);
    }
    if (this.userText) {
      this.userText.setText(`Commander: u/${this.username}`);
    }
  }

  private updateLayout(width: number, height: number): void {
    this.cameras.resize(width, height);

    if (this.bgImage) {
      this.bgImage.setPosition(width / 2, height / 2);
      this.bgImage.setDisplaySize(width, height);
    }

    const scaleFactor = Math.min(Math.min(width / 1024, height / 768), 1);

    if (this.titleText) {
      this.titleText.setPosition(width / 2, height * 0.22).setScale(scaleFactor);
    }
    if (this.userText) {
      this.userText.setPosition(width / 2, height * 0.28).setScale(scaleFactor);
    }
    if (this.countText) {
      this.countText.setPosition(width / 2, height * 0.4).setScale(scaleFactor);
    }
    if (this.incButton) {
      this.incButton.setPosition(width / 2, height * 0.54).setScale(scaleFactor);
    }
    if (this.decButton) {
      this.decButton.setPosition(width / 2, height * 0.64).setScale(scaleFactor);
    }
    if (this.goButton) {
      this.goButton.setPosition(width / 2, height * 0.76).setScale(scaleFactor);
    }
  }
}

