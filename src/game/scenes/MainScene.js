// Main Game Scene - The metaverse office map
import Phaser from 'phaser';
import { MAP_CONFIG, PLAYER_CONFIG, COLORS } from '../config/gameConfig';

export class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });

        this.player = null;
        this.cursors = null;
        this.wasdKeys = null;
        this.currentZone = 'lobby';
        this.previousZone = null;
        this.otherPlayers = new Map();
        this.furniture = [];
        this.zoneLabels = [];
        this.zoneBorders = [];

        // Callbacks for React integration
        this.onZoneChange = null;
        this.onPlayerMove = null;
    }

    init(data) {
        this.playerName = data.playerName || '익명';
        this.playerColor = data.playerColor || 'purple';
        this.onZoneChange = data.onZoneChange || null;
        this.onPlayerMove = data.onPlayerMove || null;
    }

    create() {
        // Create the tilemap
        this.createTilemap();

        // Create zone borders with glow effects
        this.createZoneBorders();

        // Create furniture
        this.createFurniture();

        // Create zone labels
        this.createZoneLabels();

        // Create the player
        this.createPlayer();

        // Setup camera
        this.setupCamera();

        // Setup input
        this.setupInput();

        // Create minimap
        this.createMinimap();

        // Start UI scene
        this.scene.launch('UIScene', {
            mainScene: this,
            playerName: this.playerName,
        });

        // Add ambient particles
        this.createAmbientEffects();
    }

    createTilemap() {
        const { tileSize, mapWidth, mapHeight, zoneBounds } = MAP_CONFIG;

        // Create a container for all tiles
        this.tileContainer = this.add.container(0, 0);

        // Generate tile map
        this.mapData = [];

        for (let y = 0; y < mapHeight; y++) {
            this.mapData[y] = [];
            for (let x = 0; x < mapWidth; x++) {
                let tileKey = 'tile-floor';
                let zone = 'lobby';
                let walkable = true;

                // Walls (borders)
                if (x === 0 || x === mapWidth - 1 || y === 0 || y === mapHeight - 1) {
                    tileKey = 'tile-wall';
                    zone = null;
                    walkable = false;
                }
                // Meeting Room 1
                else if (x >= zoneBounds['meeting-1'].x &&
                    x < zoneBounds['meeting-1'].x + zoneBounds['meeting-1'].width &&
                    y >= zoneBounds['meeting-1'].y &&
                    y < zoneBounds['meeting-1'].y + zoneBounds['meeting-1'].height) {
                    tileKey = 'tile-meeting';
                    zone = 'meeting-1';
                }
                // Meeting Room 2
                else if (x >= zoneBounds['meeting-2'].x &&
                    x < zoneBounds['meeting-2'].x + zoneBounds['meeting-2'].width &&
                    y >= zoneBounds['meeting-2'].y &&
                    y < zoneBounds['meeting-2'].y + zoneBounds['meeting-2'].height) {
                    tileKey = 'tile-meeting';
                    zone = 'meeting-2';
                }
                // Focus Zone
                else if (x >= zoneBounds['focus'].x &&
                    x < zoneBounds['focus'].x + zoneBounds['focus'].width &&
                    y >= zoneBounds['focus'].y &&
                    y < zoneBounds['focus'].y + zoneBounds['focus'].height) {
                    tileKey = 'tile-focus';
                    zone = 'focus';
                }
                // Lounge
                else if (x >= zoneBounds['lounge'].x &&
                    x < zoneBounds['lounge'].x + zoneBounds['lounge'].width &&
                    y >= zoneBounds['lounge'].y &&
                    y < zoneBounds['lounge'].y + zoneBounds['lounge'].height) {
                    tileKey = 'tile-lounge';
                    zone = 'lounge';
                }

                // Create tile sprite
                const tile = this.add.image(
                    x * tileSize + tileSize / 2,
                    y * tileSize + tileSize / 2,
                    tileKey
                );

                this.tileContainer.add(tile);

                this.mapData[y][x] = {
                    x, y, zone, walkable, tile
                };
            }
        }

        // Set world bounds
        this.physics.world.setBounds(
            0, 0,
            mapWidth * tileSize,
            mapHeight * tileSize
        );
    }

    createZoneBorders() {
        const { tileSize, zoneBounds, zones } = MAP_CONFIG;

        Object.entries(zoneBounds).forEach(([zoneId, bounds]) => {
            const x = bounds.x * tileSize;
            const y = bounds.y * tileSize;
            const width = bounds.width * tileSize;
            const height = bounds.height * tileSize;

            let color = COLORS.primary;
            if (zoneId === 'focus') color = COLORS.green;
            if (zoneId === 'lounge') color = COLORS.accent;

            // Inner glow effect
            const glow = this.add.rectangle(
                x + width / 2,
                y + height / 2,
                width - 4,
                height - 4,
                color,
                0.1
            );

            // Border
            const border = this.add.rectangle(
                x + width / 2,
                y + height / 2,
                width,
                height
            );
            border.setStrokeStyle(3, color, 0.5);
            border.setFillStyle();

            this.zoneBorders.push({ zoneId, glow, border, color });
        });
    }

    createZoneLabels() {
        const { tileSize, zoneBounds } = MAP_CONFIG;

        const labels = [
            { zone: 'meeting-1', text: '🎥 회의실 1', bounds: zoneBounds['meeting-1'] },
            { zone: 'meeting-2', text: '🎥 회의실 2', bounds: zoneBounds['meeting-2'] },
            { zone: 'focus', text: '🎧 포커스 존', bounds: zoneBounds['focus'] },
            { zone: 'lounge', text: '☕ 라운지', bounds: zoneBounds['lounge'] },
        ];

        labels.forEach(({ zone, text, bounds }) => {
            const x = (bounds.x + bounds.width / 2) * tileSize;
            const y = bounds.y * tileSize - 15;

            // Background
            const bg = this.add.rectangle(x, y, 100, 28, 0x2d1b4e, 0.9);
            bg.setStrokeStyle(1, 0xffffff, 0.1);

            // Text
            const label = this.add.text(x, y, text, {
                fontSize: '13px',
                fontFamily: 'Inter, sans-serif',
                color: '#ffffff',
                fontStyle: 'bold',
            }).setOrigin(0.5);

            this.zoneLabels.push({ zone, bg, label });
        });
    }

    createFurniture() {
        const { tileSize, zoneBounds } = MAP_CONFIG;

        // Meeting Room 1 - Conference table
        const table1 = this.add.image(
            (zoneBounds['meeting-1'].x + zoneBounds['meeting-1'].width / 2) * tileSize,
            (zoneBounds['meeting-1'].y + zoneBounds['meeting-1'].height / 2) * tileSize,
            'furniture-table'
        );

        // Meeting Room 2 - Conference table
        const table2 = this.add.image(
            (zoneBounds['meeting-2'].x + zoneBounds['meeting-2'].width / 2) * tileSize,
            (zoneBounds['meeting-2'].y + zoneBounds['meeting-2'].height / 2) * tileSize,
            'furniture-table'
        );

        // Focus Zone - Desks
        const focusBounds = zoneBounds['focus'];
        for (let i = 0; i < 4; i++) {
            const row = Math.floor(i / 2);
            const col = i % 2;
            const desk = this.add.image(
                (focusBounds.x + 1.5 + col * 3) * tileSize,
                (focusBounds.y + 1.5 + row * 2) * tileSize,
                'furniture-desk'
            );
            this.furniture.push(desk);
        }

        // Lounge - Sofa
        const loungeBounds = zoneBounds['lounge'];
        const sofa = this.add.image(
            (loungeBounds.x + loungeBounds.width / 2) * tileSize,
            (loungeBounds.y + loungeBounds.height / 2) * tileSize,
            'furniture-sofa'
        );

        // Plants in corners
        const corners = [
            { x: 1.5, y: 1.5 },
            { x: MAP_CONFIG.mapWidth - 1.5, y: 1.5 },
            { x: 1.5, y: MAP_CONFIG.mapHeight - 1.5 },
            { x: MAP_CONFIG.mapWidth - 1.5, y: MAP_CONFIG.mapHeight - 1.5 },
        ];

        corners.forEach(pos => {
            const plant = this.add.image(pos.x * tileSize, pos.y * tileSize, 'furniture-plant');
            // Add floating animation
            this.tweens.add({
                targets: plant,
                y: pos.y * tileSize - 5,
                duration: 2000 + Math.random() * 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
            this.furniture.push(plant);
        });

        // Whiteboards in meeting rooms
        const wb1 = this.add.image(
            (zoneBounds['meeting-1'].x + 0.5) * tileSize + 40,
            (zoneBounds['meeting-1'].y + 0.5) * tileSize + 25,
            'furniture-whiteboard'
        );

        const wb2 = this.add.image(
            (zoneBounds['meeting-2'].x + 0.5) * tileSize + 40,
            (zoneBounds['meeting-2'].y + 0.5) * tileSize + 25,
            'furniture-whiteboard'
        );

        this.furniture.push(table1, table2, sofa, wb1, wb2);
    }

    createPlayer() {
        const { tileSize, mapWidth, mapHeight } = MAP_CONFIG;

        // Spawn in lobby center
        const spawnX = mapWidth / 2 * tileSize;
        const spawnY = mapHeight / 2 * tileSize;

        // Create player sprite
        this.player = this.physics.add.sprite(
            spawnX,
            spawnY,
            `character-${this.playerColor}`
        );

        this.player.setCollideWorldBounds(true);
        this.player.setDepth(100);

        // Player name tag
        this.playerNameTag = this.add.container(this.player.x, this.player.y + 35);

        const nameBg = this.add.rectangle(0, 0, 80, 22, 0x2d1b4e, 0.9);
        nameBg.setStrokeStyle(1, 0xffffff, 0.1);

        const nameText = this.add.text(0, 0, this.playerName, {
            fontSize: '11px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        const youBadge = this.add.rectangle(35, 0, 20, 14, 0x00d9a5, 1);
        const youText = this.add.text(35, 0, '나', {
            fontSize: '9px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        this.playerNameTag.add([nameBg, nameText, youBadge, youText]);
        this.playerNameTag.setDepth(101);

        // Status indicator
        this.statusIndicator = this.add.circle(
            this.player.x + 15,
            this.player.y - 15,
            6,
            COLORS.green
        );
        this.statusIndicator.setDepth(102);

        // Pulsing animation for status
        this.tweens.add({
            targets: this.statusIndicator,
            alpha: 0.5,
            duration: 1000,
            yoyo: true,
            repeat: -1,
        });

        // Subtle bobbing animation
        this.tweens.add({
            targets: this.player,
            y: spawnY - 3,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    setupCamera() {
        const { tileSize, mapWidth, mapHeight } = MAP_CONFIG;

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setBounds(
            0, 0,
            mapWidth * tileSize,
            mapHeight * tileSize
        );
        this.cameras.main.setZoom(1);
    }

    setupInput() {
        // Arrow keys
        this.cursors = this.input.keyboard.createCursorKeys();

        // WASD keys
        this.wasdKeys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
        });
    }

    createMinimap() {
        const { tileSize, mapWidth, mapHeight, zoneBounds } = MAP_CONFIG;
        const minimapScale = 0.08;
        const minimapWidth = mapWidth * tileSize * minimapScale;
        const minimapHeight = mapHeight * tileSize * minimapScale;

        // Position in bottom-right
        const padding = 20;
        const x = this.cameras.main.width - minimapWidth - padding;
        const y = this.cameras.main.height - minimapHeight - padding;

        // Create minimap container (fixed to camera)
        this.minimapContainer = this.add.container(0, 0);
        this.minimapContainer.setScrollFactor(0);
        this.minimapContainer.setDepth(200);

        // Background
        const bg = this.add.rectangle(
            x + minimapWidth / 2,
            y + minimapHeight / 2,
            minimapWidth + 16,
            minimapHeight + 16,
            0x2d1b4e,
            0.9
        );
        bg.setStrokeStyle(1, 0xffffff, 0.1);

        // Map representation
        const mapGfx = this.add.graphics();
        mapGfx.fillStyle(0x1a1025, 1);
        mapGfx.fillRect(x, y, minimapWidth, minimapHeight);

        // Zone colors on minimap
        Object.entries(zoneBounds).forEach(([zoneId, bounds]) => {
            let color = 0x667eea;
            if (zoneId === 'focus') color = 0x00d9a5;
            if (zoneId === 'lounge') color = 0xf093fb;

            mapGfx.fillStyle(color, 0.4);
            mapGfx.fillRect(
                x + bounds.x * tileSize * minimapScale,
                y + bounds.y * tileSize * minimapScale,
                bounds.width * tileSize * minimapScale,
                bounds.height * tileSize * minimapScale
            );
        });

        // Player dot
        this.minimapPlayerDot = this.add.circle(x, y, 4, COLORS.green);

        this.minimapContainer.add([bg, mapGfx, this.minimapPlayerDot]);

        // Store minimap info for updates
        this.minimapInfo = { x, y, scale: minimapScale, tileSize };
    }

    createAmbientEffects() {
        // Floating particles
        const particles = this.add.particles(0, 0, 'ui-indicator', {
            x: { min: 0, max: MAP_CONFIG.mapWidth * MAP_CONFIG.tileSize },
            y: { min: 0, max: MAP_CONFIG.mapHeight * MAP_CONFIG.tileSize },
            scale: { start: 0.1, end: 0 },
            alpha: { start: 0.3, end: 0 },
            lifespan: 4000,
            frequency: 500,
            blendMode: 'ADD',
        });
        particles.setDepth(1);
    }

    update(time, delta) {
        if (!this.player) return;

        this.handleMovement();
        this.updatePlayerUI();
        this.checkZone();
        this.updateMinimap();
    }

    handleMovement() {
        const { speed, sprintMultiplier } = PLAYER_CONFIG;

        let velocityX = 0;
        let velocityY = 0;

        // Check input
        const moveUp = this.cursors.up.isDown || this.wasdKeys.up.isDown;
        const moveDown = this.cursors.down.isDown || this.wasdKeys.down.isDown;
        const moveLeft = this.cursors.left.isDown || this.wasdKeys.left.isDown;
        const moveRight = this.cursors.right.isDown || this.wasdKeys.right.isDown;
        const sprint = this.wasdKeys.shift.isDown;

        if (moveUp) velocityY = -1;
        if (moveDown) velocityY = 1;
        if (moveLeft) velocityX = -1;
        if (moveRight) velocityX = 1;

        // Normalize diagonal movement
        if (velocityX !== 0 && velocityY !== 0) {
            velocityX *= 0.707;
            velocityY *= 0.707;
        }

        // Apply speed
        let currentSpeed = speed;
        if (sprint) currentSpeed *= sprintMultiplier;

        this.player.setVelocity(velocityX * currentSpeed, velocityY * currentSpeed);

        // Collision with walls
        const tileX = Math.floor(this.player.x / MAP_CONFIG.tileSize);
        const tileY = Math.floor(this.player.y / MAP_CONFIG.tileSize);

        if (this.mapData[tileY] && this.mapData[tileY][tileX]) {
            if (!this.mapData[tileY][tileX].walkable) {
                this.player.setVelocity(0, 0);
            }
        }

        // Notify position change
        if (this.onPlayerMove && (velocityX !== 0 || velocityY !== 0)) {
            this.onPlayerMove({ x: this.player.x, y: this.player.y });
        }
    }

    updatePlayerUI() {
        // Update name tag position
        this.playerNameTag.setPosition(this.player.x, this.player.y + 35);

        // Update status indicator
        this.statusIndicator.setPosition(this.player.x + 15, this.player.y - 15);
    }

    checkZone() {
        const tileX = Math.floor(this.player.x / MAP_CONFIG.tileSize);
        const tileY = Math.floor(this.player.y / MAP_CONFIG.tileSize);

        if (this.mapData[tileY] && this.mapData[tileY][tileX]) {
            const newZone = this.mapData[tileY][tileX].zone || 'lobby';

            if (newZone !== this.currentZone) {
                this.previousZone = this.currentZone;
                this.currentZone = newZone;

                // Update zone border effects
                this.updateZoneBorders();

                // Callback for React integration
                if (this.onZoneChange) {
                    this.onZoneChange(newZone, this.previousZone);
                }

                // Visual feedback
                this.showZoneNotification(newZone);
            }
        }
    }

    updateZoneBorders() {
        this.zoneBorders.forEach(({ zoneId, glow, border, color }) => {
            const isActive = zoneId === this.currentZone;

            this.tweens.add({
                targets: glow,
                alpha: isActive ? 0.3 : 0.1,
                duration: 300,
            });

            border.setStrokeStyle(isActive ? 4 : 2, color, isActive ? 0.8 : 0.3);
        });
    }

    showZoneNotification(zone) {
        const zoneNames = {
            'lobby': '로비',
            'meeting-1': '🎥 회의실 1',
            'meeting-2': '🎥 회의실 2',
            'focus': '🎧 포커스 존',
            'lounge': '☕ 라운지',
        };

        const zoneMessages = {
            'meeting-1': '화상통화가 시작됩니다',
            'meeting-2': '화상통화가 시작됩니다',
            'focus': '집중 모드가 활성화됩니다',
            'lounge': '자유롭게 대화하세요',
        };

        const name = zoneNames[zone] || zone;
        const message = zoneMessages[zone] || '';

        // Create notification
        const notification = this.add.container(
            this.cameras.main.centerX,
            80
        );
        notification.setScrollFactor(0);
        notification.setDepth(300);
        notification.setAlpha(0);

        const bg = this.add.rectangle(0, 0, 300, 50, 0x2d1b4e, 0.95);
        bg.setStrokeStyle(1, 0xffffff, 0.1);

        const text = this.add.text(0, message ? -8 : 0, name, {
            fontSize: '16px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        notification.add([bg, text]);

        if (message) {
            const subText = this.add.text(0, 10, message, {
                fontSize: '12px',
                fontFamily: 'Inter, sans-serif',
                color: '#a0a0a0',
            }).setOrigin(0.5);
            notification.add(subText);
        }

        // Animate in and out
        this.tweens.add({
            targets: notification,
            alpha: 1,
            y: 100,
            duration: 300,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.time.delayedCall(2000, () => {
                    this.tweens.add({
                        targets: notification,
                        alpha: 0,
                        y: 80,
                        duration: 300,
                        onComplete: () => notification.destroy(),
                    });
                });
            },
        });
    }

    updateMinimap() {
        if (!this.minimapInfo || !this.minimapPlayerDot) return;

        const { x, y, scale, tileSize } = this.minimapInfo;

        this.minimapPlayerDot.setPosition(
            x + this.player.x * scale,
            y + this.player.y * scale
        );
    }

    // Public methods for React integration
    setPlayerPosition(x, y) {
        if (this.player) {
            this.player.setPosition(x * MAP_CONFIG.tileSize, y * MAP_CONFIG.tileSize);
        }
    }

    teleportToZone(zoneId) {
        const bounds = MAP_CONFIG.zoneBounds[zoneId];
        if (bounds) {
            const x = (bounds.x + bounds.width / 2) * MAP_CONFIG.tileSize;
            const y = (bounds.y + bounds.height / 2) * MAP_CONFIG.tileSize;
            this.player.setPosition(x, y);
        }
    }

    addOtherPlayer(id, name, color, position) {
        const sprite = this.physics.add.sprite(
            position.x,
            position.y,
            `character-${color}`
        );
        sprite.setDepth(99);

        // Name tag
        const nameTag = this.add.text(position.x, position.y + 30, name, {
            fontSize: '11px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
            backgroundColor: '#2d1b4e',
            padding: { x: 8, y: 4 },
        }).setOrigin(0.5).setDepth(99);

        this.otherPlayers.set(id, { sprite, nameTag });
    }

    updateOtherPlayer(id, position) {
        const player = this.otherPlayers.get(id);
        if (player) {
            player.sprite.setPosition(position.x, position.y);
            player.nameTag.setPosition(position.x, position.y + 30);
        }
    }

    removeOtherPlayer(id) {
        const player = this.otherPlayers.get(id);
        if (player) {
            player.sprite.destroy();
            player.nameTag.destroy();
            this.otherPlayers.delete(id);
        }
    }
}
