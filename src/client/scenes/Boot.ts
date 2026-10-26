import { Scene } from 'phaser';

export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    // Boot scene can load minimal assets if needed
  }

  create(): void {
    this.scene.start('Preloader');
  }
}

