import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { GAME_CONFIG } from '../../game/config/gameConfig';
import { BootScene } from '../../game/scenes/BootScene';
import { MainScene } from '../../game/scenes/MainScene';
import { UIScene } from '../../game/scenes/UIScene';
import useStore from '../../store/useStore';
import './PhaserGame.css';

const PhaserGame = ({ playerName, playerColor }) => {
    const gameRef = useRef(null);
    const containerRef = useRef(null);
    const [gameInstance, setGameInstance] = useState(null);
    const playerDataRef = useRef({ playerName, playerColor });

    const {
        setUserPosition,
        setVideoCallActive,
        setFocusModeActive,
        setWhiteboardOpen,
    } = useStore();

    // Keep ref updated
    useEffect(() => {
        playerDataRef.current = { playerName, playerColor };
    }, [playerName, playerColor]);

    useEffect(() => {
        if (containerRef.current && !gameRef.current) {
            // Custom BootScene that passes data
            class CustomBootScene extends BootScene {
                create() {
                    // Get player data from ref
                    const { playerName: name, playerColor: color } = playerDataRef.current;

                    // Transition to main scene with data
                    this.time.delayedCall(500, () => {
                        this.scene.start('MainScene', {
                            playerName: name || '익명',
                            playerColor: color || 'purple',
                            onZoneChange: null,
                            onPlayerMove: null,
                        });
                    });
                }
            }

            // Create game config
            const config = {
                type: Phaser.AUTO,
                parent: containerRef.current,
                backgroundColor: '#0f0a14',
                pixelArt: true,
                scale: {
                    mode: Phaser.Scale.RESIZE,
                    autoCenter: Phaser.Scale.CENTER_BOTH,
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight,
                },
                physics: {
                    default: 'arcade',
                    arcade: {
                        gravity: { y: 0 },
                        debug: false,
                    },
                },
                scene: [CustomBootScene, MainScene, UIScene],
            };

            // Create game instance
            const game = new Phaser.Game(config);
            gameRef.current = game;
            setGameInstance(game);

            // Listen for zone changes
            game.events.on('zoneChange', ({ newZone, oldZone }) => {
                handleZoneChange(newZone, oldZone);
            });

            // Listen for whiteboard open
            game.events.on('openWhiteboard', () => {
                setWhiteboardOpen(true);
            });

            // Handle resize
            const handleResize = () => {
                if (game && containerRef.current) {
                    game.scale.resize(
                        containerRef.current.clientWidth,
                        containerRef.current.clientHeight
                    );
                }
            };

            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
                if (game) {
                    game.destroy(true);
                    gameRef.current = null;
                }
            };
        }
    }, []);

    // Update player info when props change
    useEffect(() => {
        if (gameRef.current) {
            const mainScene = gameRef.current.scene.getScene('MainScene');
            if (mainScene && mainScene.scene.isActive()) {
                mainScene.playerName = playerName;
                mainScene.playerColor = playerColor;
            }
        }
    }, [playerName, playerColor]);

    const handleZoneChange = (newZone, oldZone) => {
        console.log(`Zone changed: ${oldZone} -> ${newZone}`);

        // Handle video call for meeting rooms
        if (newZone === 'meeting-1' || newZone === 'meeting-2') {
            setVideoCallActive(true, newZone);
        } else if (oldZone === 'meeting-1' || oldZone === 'meeting-2') {
            setVideoCallActive(false, null);
        }

        // Handle focus mode
        if (newZone === 'focus') {
            setFocusModeActive(true);
        } else if (oldZone === 'focus') {
            setFocusModeActive(false);
        }
    };

    // Expose game methods to parent
    const teleportToZone = (zoneId) => {
        if (gameRef.current) {
            const mainScene = gameRef.current.scene.getScene('MainScene');
            if (mainScene && mainScene.scene.isActive()) {
                mainScene.teleportToZone(zoneId);
            }
        }
    };

    return (
        <div className="phaser-game-container" ref={containerRef}>
            {/* Phaser will render here */}
        </div>
    );
};

export default PhaserGame;
