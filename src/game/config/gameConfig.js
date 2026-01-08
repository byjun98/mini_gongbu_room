// Phaser Game Configuration
import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene';
import { MainScene } from '../scenes/MainScene';
import { UIScene } from '../scenes/UIScene';

export const GAME_CONFIG = {
    type: Phaser.AUTO,
    parent: 'phaser-game',
    backgroundColor: '#0f0a14',
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: window.innerWidth,
        height: window.innerHeight - 60, // Header height
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false,
        },
    },
    scene: [BootScene, MainScene, UIScene],
};

// Map Configuration
export const MAP_CONFIG = {
    tileSize: 48,
    mapWidth: 24,
    mapHeight: 18,

    // Zone definitions
    zones: {
        LOBBY: { id: 'lobby', name: '로비', color: 0x667eea },
        MEETING_1: { id: 'meeting-1', name: '회의실 1', color: 0x667eea },
        MEETING_2: { id: 'meeting-2', name: '회의실 2', color: 0x764ba2 },
        FOCUS: { id: 'focus', name: '포커스 존', color: 0x00d9a5 },
        LOUNGE: { id: 'lounge', name: '라운지', color: 0xf093fb },
    },

    // Zone boundaries (in tiles)
    zoneBounds: {
        'meeting-1': { x: 2, y: 2, width: 6, height: 5 },
        'meeting-2': { x: 16, y: 2, width: 6, height: 5 },
        'focus': { x: 9, y: 11, width: 6, height: 5 },
        'lounge': { x: 2, y: 11, width: 5, height: 5 },
    },
};

// Player Configuration
export const PLAYER_CONFIG = {
    speed: 200,
    sprintMultiplier: 1.5,
    animationFrameRate: 8,
};

// Colors
export const COLORS = {
    primary: 0x667eea,
    secondary: 0x764ba2,
    accent: 0xf093fb,
    green: 0x00d9a5,
    red: 0xff6b6b,
    blue: 0x4facfe,
    white: 0xffffff,
    dark: 0x0f0a14,
    cardBg: 0x2d1b4e,
};
