import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
// import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { Victory } from './scenes/Victory';
import { TankBattle } from './scenes/TankBattle';
import { AUTO, Game } from 'phaser';
import { Preloader } from './scenes/Preloader';
import { BGMPlayer } from './managers/BGMPlayer';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 512,  // 416 (game area) + 96 (score panel)
    height: 416,
    parent: 'game-container',
    backgroundColor: '#000000',
    render: {
        antialias: true,
        pixelArt: false,
        roundPixels: false
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 512,
        height: 416
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        TankBattle,
        GameOver,
        Victory
    ],
    physics: {
        default: "arcade",
        arcade: {
            gravity: {x: 0, y: 0},
            debug: false
        }
    }
};

const StartGame = (parent: string) => {
    const game = new Game({ ...config, parent });
    
    // Initialize BGMPlayer with the game instance
    BGMPlayer.getInstance().initialize(game);
    
    return game;
}

export default StartGame;
