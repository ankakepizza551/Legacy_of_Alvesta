import Phaser from 'phaser';
import { TitleScene } from './scenes/TitleScene.js';
import { PrologueScene } from './scenes/PrologueScene.js';
import { NameInputScene } from './scenes/NameInputScene.js';
import { WorldScene } from './scenes/WorldScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { DialogScene } from './scenes/DialogScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { EndingScene } from './scenes/EndingScene.js';

const config = {
  type: Phaser.AUTO,
  width: 640,
  height: 480,
  parent: 'game-container',
  backgroundColor: '#000000',
  pixelArt: true,
  scene: [
    TitleScene,
    PrologueScene,
    NameInputScene,
    WorldScene,
    BattleScene,
    MenuScene,
    DialogScene,
    GameOverScene,
    EndingScene,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);
export default game;
