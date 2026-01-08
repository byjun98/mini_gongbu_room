// Boot Scene - Load all assets
import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Create loading UI
        this.createLoadingScreen();

        // Generate assets programmatically (no external files needed)
        this.generateAssets();
    }

    createLoadingScreen() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Background
        this.add.rectangle(width / 2, height / 2, width, height, 0x0f0a14);

        // Logo text
        const titleText = this.add.text(width / 2, height / 2 - 60, '🏠 MetaOffice', {
            fontSize: '42px',
            fontFamily: 'Outfit, Inter, sans-serif',
            color: '#ffffff',
        }).setOrigin(0.5);

        // Loading text
        this.loadingText = this.add.text(width / 2, height / 2 + 20, '메타버스 공간을 준비하고 있습니다...', {
            fontSize: '16px',
            fontFamily: 'Inter, sans-serif',
            color: '#a0a0a0',
        }).setOrigin(0.5);

        // Progress bar background
        const barWidth = 300;
        const barHeight = 6;
        this.add.rectangle(width / 2, height / 2 + 60, barWidth, barHeight, 0x2d1b4e);

        // Progress bar fill
        this.progressBar = this.add.rectangle(
            width / 2 - barWidth / 2,
            height / 2 + 60,
            0,
            barHeight,
            0x667eea
        ).setOrigin(0, 0.5);

        // Update progress
        this.load.on('progress', (value) => {
            this.progressBar.width = barWidth * value;
        });
    }

    generateAssets() {
        // Generate character sprites
        this.generateCharacterSprites();

        // Generate tile sprites
        this.generateTileSprites();

        // Generate furniture sprites
        this.generateFurnitureSprites();

        // Generate UI elements
        this.generateUISprites();
    }

    generateCharacterSprites() {
        // Character base (simple colored circle with body)
        const colors = [
            { name: 'purple', color: 0x667eea },
            { name: 'pink', color: 0xf093fb },
            { name: 'blue', color: 0x4facfe },
            { name: 'green', color: 0x00d9a5 },
            { name: 'orange', color: 0xfcb69f },
            { name: 'red', color: 0xff6b6b },
        ];

        colors.forEach(({ name, color }) => {
            // Create character texture
            const graphics = this.add.graphics();

            // Body (circle)
            graphics.fillStyle(color, 1);
            graphics.fillCircle(24, 32, 20);

            // Border
            graphics.lineStyle(3, 0xffffff, 0.5);
            graphics.strokeCircle(24, 32, 20);

            // Shadow
            graphics.fillStyle(0x000000, 0.3);
            graphics.fillEllipse(24, 52, 28, 8);

            // Generate texture
            graphics.generateTexture(`character-${name}`, 48, 56);
            graphics.destroy();
        });

        // Default character
        const defaultGraphics = this.add.graphics();
        defaultGraphics.fillStyle(0x667eea, 1);
        defaultGraphics.fillCircle(24, 32, 20);
        defaultGraphics.lineStyle(3, 0xffffff, 0.5);
        defaultGraphics.strokeCircle(24, 32, 20);
        defaultGraphics.fillStyle(0x000000, 0.3);
        defaultGraphics.fillEllipse(24, 52, 28, 8);
        defaultGraphics.generateTexture('character-default', 48, 56);
        defaultGraphics.destroy();
    }

    generateTileSprites() {
        const tileSize = 48;

        // Floor tile
        const floorGraphics = this.add.graphics();
        floorGraphics.fillStyle(0x1a1025, 1);
        floorGraphics.fillRect(0, 0, tileSize, tileSize);
        floorGraphics.lineStyle(1, 0xffffff, 0.03);
        floorGraphics.strokeRect(0, 0, tileSize, tileSize);
        // Add subtle gradient effect
        floorGraphics.fillStyle(0xffffff, 0.02);
        floorGraphics.fillCircle(15, 15, 20);
        floorGraphics.generateTexture('tile-floor', tileSize, tileSize);
        floorGraphics.destroy();

        // Wall tile
        const wallGraphics = this.add.graphics();
        wallGraphics.fillStyle(0x2d1b4e, 1);
        wallGraphics.fillRect(0, 0, tileSize, tileSize);
        wallGraphics.fillStyle(0x000000, 0.3);
        wallGraphics.fillRect(0, 0, tileSize, 8);
        wallGraphics.generateTexture('tile-wall', tileSize, tileSize);
        wallGraphics.destroy();

        // Meeting room tile
        const meetingGraphics = this.add.graphics();
        meetingGraphics.fillStyle(0x1a1025, 1);
        meetingGraphics.fillRect(0, 0, tileSize, tileSize);
        meetingGraphics.fillStyle(0x667eea, 0.15);
        meetingGraphics.fillRect(0, 0, tileSize, tileSize);
        meetingGraphics.lineStyle(1, 0x667eea, 0.1);
        meetingGraphics.strokeRect(0, 0, tileSize, tileSize);
        meetingGraphics.generateTexture('tile-meeting', tileSize, tileSize);
        meetingGraphics.destroy();

        // Focus zone tile
        const focusGraphics = this.add.graphics();
        focusGraphics.fillStyle(0x1a1025, 1);
        focusGraphics.fillRect(0, 0, tileSize, tileSize);
        focusGraphics.fillStyle(0x00d9a5, 0.1);
        focusGraphics.fillRect(0, 0, tileSize, tileSize);
        focusGraphics.lineStyle(1, 0x00d9a5, 0.1);
        focusGraphics.strokeRect(0, 0, tileSize, tileSize);
        focusGraphics.generateTexture('tile-focus', tileSize, tileSize);
        focusGraphics.destroy();

        // Lounge tile
        const loungeGraphics = this.add.graphics();
        loungeGraphics.fillStyle(0x1a1025, 1);
        loungeGraphics.fillRect(0, 0, tileSize, tileSize);
        loungeGraphics.fillStyle(0xf093fb, 0.1);
        loungeGraphics.fillRect(0, 0, tileSize, tileSize);
        loungeGraphics.lineStyle(1, 0xf093fb, 0.1);
        loungeGraphics.strokeRect(0, 0, tileSize, tileSize);
        loungeGraphics.generateTexture('tile-lounge', tileSize, tileSize);
        loungeGraphics.destroy();
    }

    generateFurnitureSprites() {
        // Conference table
        const tableGraphics = this.add.graphics();
        tableGraphics.fillStyle(0x3d2a5c, 1);
        tableGraphics.fillRoundedRect(0, 0, 120, 60, 8);
        tableGraphics.lineStyle(2, 0xffffff, 0.1);
        tableGraphics.strokeRoundedRect(0, 0, 120, 60, 8);
        tableGraphics.generateTexture('furniture-table', 120, 60);
        tableGraphics.destroy();

        // Desk
        const deskGraphics = this.add.graphics();
        deskGraphics.fillStyle(0x2a3a4a, 1);
        deskGraphics.fillRoundedRect(0, 0, 50, 40, 4);
        deskGraphics.lineStyle(2, 0xffffff, 0.08);
        deskGraphics.strokeRoundedRect(0, 0, 50, 40, 4);
        // Monitor
        deskGraphics.fillStyle(0x4facfe, 0.3);
        deskGraphics.fillRect(15, 8, 20, 15);
        deskGraphics.generateTexture('furniture-desk', 50, 40);
        deskGraphics.destroy();

        // Sofa
        const sofaGraphics = this.add.graphics();
        sofaGraphics.fillStyle(0x5a3a6a, 1);
        sofaGraphics.fillRoundedRect(0, 0, 80, 45, 10);
        sofaGraphics.lineStyle(2, 0xffffff, 0.1);
        sofaGraphics.strokeRoundedRect(0, 0, 80, 45, 10);
        // Cushions
        sofaGraphics.fillStyle(0x4a2a5a, 1);
        sofaGraphics.fillRoundedRect(5, 5, 30, 25, 5);
        sofaGraphics.fillRoundedRect(45, 5, 30, 25, 5);
        sofaGraphics.generateTexture('furniture-sofa', 80, 45);
        sofaGraphics.destroy();

        // Plant
        const plantGraphics = this.add.graphics();
        // Pot
        plantGraphics.fillStyle(0x8b4513, 1);
        plantGraphics.fillRoundedRect(10, 25, 20, 15, 3);
        // Leaves
        plantGraphics.fillStyle(0x228b22, 1);
        plantGraphics.fillCircle(20, 15, 12);
        plantGraphics.fillStyle(0x32cd32, 1);
        plantGraphics.fillCircle(15, 12, 8);
        plantGraphics.fillCircle(25, 10, 7);
        plantGraphics.generateTexture('furniture-plant', 40, 40);
        plantGraphics.destroy();

        // Whiteboard
        const whiteboardGraphics = this.add.graphics();
        whiteboardGraphics.fillStyle(0x333333, 1);
        whiteboardGraphics.fillRect(0, 0, 80, 50);
        whiteboardGraphics.fillStyle(0xffffff, 1);
        whiteboardGraphics.fillRect(4, 4, 72, 42);
        // Some scribbles
        whiteboardGraphics.lineStyle(2, 0x667eea, 0.5);
        whiteboardGraphics.lineBetween(10, 15, 50, 15);
        whiteboardGraphics.lineBetween(10, 25, 40, 25);
        whiteboardGraphics.lineStyle(2, 0xff6b6b, 0.5);
        whiteboardGraphics.lineBetween(55, 20, 70, 35);
        whiteboardGraphics.generateTexture('furniture-whiteboard', 80, 50);
        whiteboardGraphics.destroy();
    }

    generateUISprites() {
        // Zone indicator
        const indicatorGraphics = this.add.graphics();
        indicatorGraphics.fillStyle(0x667eea, 1);
        indicatorGraphics.fillCircle(8, 8, 8);
        indicatorGraphics.generateTexture('ui-indicator', 16, 16);
        indicatorGraphics.destroy();

        // Glow effect
        const glowGraphics = this.add.graphics();
        glowGraphics.fillStyle(0x667eea, 0.3);
        glowGraphics.fillCircle(32, 32, 32);
        glowGraphics.fillStyle(0x667eea, 0.5);
        glowGraphics.fillCircle(32, 32, 20);
        glowGraphics.generateTexture('ui-glow', 64, 64);
        glowGraphics.destroy();
    }

    create() {
        // Transition to main scene
        this.time.delayedCall(500, () => {
            this.scene.start('MainScene');
        });
    }
}
