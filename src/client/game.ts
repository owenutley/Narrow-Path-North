import * as Phaser from 'phaser';
import { AUTO, Game } from 'phaser';
import { Boot } from './scenes/Boot';
import { MainMenu } from './scenes/MainMenu';
import { Game as MainGame } from './scenes/Game';

const config: Phaser.Types.Core.GameConfig = {
  type: AUTO,
  parent: 'game-container',
  backgroundColor: '#060a12',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1024,
    height: 768,
  },
  scene: [Boot, MainMenu, MainGame],
};

export const startGame = (parent: string): Game => {
  return new Game({ ...config, parent });
};

document.addEventListener('DOMContentLoaded', () => {
  startGame('game-container');
});
