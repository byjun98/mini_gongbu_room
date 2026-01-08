// UI Scene - Overlay UI elements
import Phaser from 'phaser';
import { COLORS } from '../config/gameConfig';

export class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
        this.mainScene = null;
        this.playerName = '';
    }

    init(data) {
        this.mainScene = data.mainScene;
        this.playerName = data.playerName || '익명';
    }

    create() {
        // Movement guide
        this.createMovementGuide();

        // Current zone display
        this.createZoneDisplay();

        // Quick action buttons
        this.createQuickActions();

        // Listen for zone changes
        if (this.mainScene) {
            this.mainScene.onZoneChange = (newZone, oldZone) => {
                this.updateZoneDisplay(newZone);

                // Emit event for React
                this.game.events.emit('zoneChange', { newZone, oldZone });
            };
        }
    }

    createMovementGuide() {
        const padding = 20;
        const x = padding;
        const y = this.cameras.main.height - padding;

        const container = this.add.container(x, y);

        // Background
        const bg = this.add.rectangle(60, -40, 140, 90, 0x2d1b4e, 0.9);
        bg.setStrokeStyle(1, 0xffffff, 0.1);

        // Title
        const title = this.add.text(60, -70, '이동', {
            fontSize: '11px',
            fontFamily: 'Inter, sans-serif',
            color: '#888888',
        }).setOrigin(0.5);

        // Keys
        const keyStyle = {
            fontSize: '12px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
            backgroundColor: '#1a1025',
            padding: { x: 8, y: 6 },
        };

        // W key
        const wKey = this.add.text(60, -50, 'W', keyStyle).setOrigin(0.5);

        // A, S, D keys
        const aKey = this.add.text(30, -25, 'A', keyStyle).setOrigin(0.5);
        const sKey = this.add.text(60, -25, 'S', keyStyle).setOrigin(0.5);
        const dKey = this.add.text(90, -25, 'D', keyStyle).setOrigin(0.5);

        // Shift hint
        const shiftHint = this.add.text(60, -5, 'Shift로 달리기', {
            fontSize: '10px',
            fontFamily: 'Inter, sans-serif',
            color: '#666666',
        }).setOrigin(0.5);

        container.add([bg, title, wKey, aKey, sKey, dKey, shiftHint]);
        container.setScrollFactor(0);
        container.setDepth(500);
    }

    createZoneDisplay() {
        const x = this.cameras.main.width / 2;
        const y = 30;

        this.zoneContainer = this.add.container(x, y);

        // Background
        this.zoneBg = this.add.rectangle(0, 0, 160, 36, 0x2d1b4e, 0.9);
        this.zoneBg.setStrokeStyle(1, 0xffffff, 0.1);

        // Zone indicator dot
        this.zoneDot = this.add.circle(-60, 0, 5, COLORS.primary);

        // Zone text
        this.zoneText = this.add.text(0, 0, '로비', {
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
            fontStyle: 'bold',
        }).setOrigin(0.5);

        this.zoneContainer.add([this.zoneBg, this.zoneDot, this.zoneText]);
        this.zoneContainer.setScrollFactor(0);
        this.zoneContainer.setDepth(500);

        // Pulse animation for dot
        this.tweens.add({
            targets: this.zoneDot,
            alpha: 0.5,
            duration: 1000,
            yoyo: true,
            repeat: -1,
        });
    }

    updateZoneDisplay(zone) {
        const zoneInfo = {
            'lobby': { name: '로비', color: COLORS.primary },
            'meeting-1': { name: '🎥 회의실 1', color: COLORS.primary },
            'meeting-2': { name: '🎥 회의실 2', color: COLORS.secondary },
            'focus': { name: '🎧 포커스 존', color: COLORS.green },
            'lounge': { name: '☕ 라운지', color: COLORS.accent },
        };

        const info = zoneInfo[zone] || zoneInfo['lobby'];

        // Update text
        this.zoneText.setText(info.name);

        // Update color
        this.zoneDot.setFillStyle(info.color);

        // Animate
        this.tweens.add({
            targets: this.zoneContainer,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 100,
            yoyo: true,
        });
    }

    createQuickActions() {
        const padding = 20;
        const x = this.cameras.main.width - padding;
        const y = this.cameras.main.height / 2;

        const container = this.add.container(x, y);

        const actions = [
            { icon: '🎥', label: '회의실 1', zone: 'meeting-1', y: -100 },
            { icon: '📹', label: '회의실 2', zone: 'meeting-2', y: -50 },
            { icon: '🎧', label: '포커스', zone: 'focus', y: 0 },
            { icon: '☕', label: '라운지', zone: 'lounge', y: 50 },
            { icon: '📋', label: '화이트보드', action: 'whiteboard', y: 100 },
        ];

        actions.forEach(action => {
            const btn = this.createActionButton(action);
            btn.setPosition(-30, action.y);
            container.add(btn);
        });

        container.setScrollFactor(0);
        container.setDepth(500);
    }

    createActionButton({ icon, label, zone, action }) {
        const container = this.add.container(0, 0);

        // Background
        const bg = this.add.rectangle(0, 0, 50, 50, 0x2d1b4e, 0.9);
        bg.setStrokeStyle(1, 0xffffff, 0.1);

        // Icon
        const iconText = this.add.text(0, 0, icon, {
            fontSize: '24px',
        }).setOrigin(0.5);

        // Tooltip
        const tooltip = this.add.container(-70, 0);
        const tooltipBg = this.add.rectangle(0, 0, 80, 28, 0x2d1b4e, 0.95);
        tooltipBg.setStrokeStyle(1, 0xffffff, 0.1);
        const tooltipText = this.add.text(0, 0, label, {
            fontSize: '11px',
            fontFamily: 'Inter, sans-serif',
            color: '#ffffff',
        }).setOrigin(0.5);
        tooltip.add([tooltipBg, tooltipText]);
        tooltip.setAlpha(0);

        container.add([bg, iconText, tooltip]);

        // Make interactive
        bg.setInteractive({ useHandCursor: true });

        bg.on('pointerover', () => {
            bg.setFillStyle(0x3d2a5c);
            bg.setStrokeStyle(2, COLORS.primary, 0.8);
            this.tweens.add({
                targets: container,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 100,
            });
            this.tweens.add({
                targets: tooltip,
                alpha: 1,
                duration: 200,
            });
        });

        bg.on('pointerout', () => {
            bg.setFillStyle(0x2d1b4e);
            bg.setStrokeStyle(1, 0xffffff, 0.1);
            this.tweens.add({
                targets: container,
                scaleX: 1,
                scaleY: 1,
                duration: 100,
            });
            this.tweens.add({
                targets: tooltip,
                alpha: 0,
                duration: 200,
            });
        });

        bg.on('pointerdown', () => {
            if (zone && this.mainScene) {
                this.mainScene.teleportToZone(zone);
            }
            if (action === 'whiteboard') {
                this.game.events.emit('openWhiteboard');
            }
        });

        return container;
    }

    update() {
        // Update any dynamic UI elements here
    }
}
