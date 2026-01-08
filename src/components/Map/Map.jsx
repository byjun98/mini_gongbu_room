import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore, { TILE_TYPES, ZONES } from '../../store/useStore';
import Character from './Character';
import './Map.css';

const Map = () => {
    const mapRef = useRef(null);
    const [camera, setCamera] = useState({ x: 0, y: 0 });
    const [pressedKeys, setPressedKeys] = useState(new Set());

    const {
        user,
        otherUsers,
        map,
        furniture,
        mapSize,
        tileSize,
        currentZone,
        setUserPosition,
        setUserDirection,
    } = useStore();

    // 카메라 위치 업데이트
    useEffect(() => {
        if (mapRef.current) {
            const container = mapRef.current.parentElement;
            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;

            const cameraX = (user.position.x * tileSize) - (containerWidth / 2) + (tileSize / 2);
            const cameraY = (user.position.y * tileSize) - (containerHeight / 2) + (tileSize / 2);

            const maxX = (mapSize.width * tileSize) - containerWidth;
            const maxY = (mapSize.height * tileSize) - containerHeight;

            setCamera({
                x: Math.max(0, Math.min(maxX, cameraX)),
                y: Math.max(0, Math.min(maxY, cameraY)),
            });
        }
    }, [user.position, mapSize, tileSize]);

    // 키보드 이동 처리
    const handleKeyDown = useCallback((e) => {
        const movementKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
        if (movementKeys.includes(e.key)) {
            e.preventDefault();
            setPressedKeys((prev) => new Set(prev).add(e.key.toLowerCase()));
        }
    }, []);

    const handleKeyUp = useCallback((e) => {
        setPressedKeys((prev) => {
            const newSet = new Set(prev);
            newSet.delete(e.key.toLowerCase());
            return newSet;
        });
    }, []);

    // 이동 로직
    useEffect(() => {
        if (pressedKeys.size === 0) return;

        const moveInterval = setInterval(() => {
            let dx = 0;
            let dy = 0;
            const speed = 0.15;

            if (pressedKeys.has('arrowup') || pressedKeys.has('w')) {
                dy -= speed;
                setUserDirection('up');
            }
            if (pressedKeys.has('arrowdown') || pressedKeys.has('s')) {
                dy += speed;
                setUserDirection('down');
            }
            if (pressedKeys.has('arrowleft') || pressedKeys.has('a')) {
                dx -= speed;
                setUserDirection('left');
            }
            if (pressedKeys.has('arrowright') || pressedKeys.has('d')) {
                dx += speed;
                setUserDirection('right');
            }

            if (dx !== 0 || dy !== 0) {
                const newX = user.position.x + dx;
                const newY = user.position.y + dy;

                // 충돌 감지
                const tileX = Math.floor(newX);
                const tileY = Math.floor(newY);

                if (
                    tileX >= 0 && tileX < mapSize.width &&
                    tileY >= 0 && tileY < mapSize.height &&
                    map[tileY][tileX].type !== TILE_TYPES.WALL
                ) {
                    setUserPosition(newX, newY);
                }
            }
        }, 30);

        return () => clearInterval(moveInterval);
    }, [pressedKeys, user.position, map, mapSize, setUserPosition, setUserDirection]);

    // 이벤트 리스너 등록
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [handleKeyDown, handleKeyUp]);

    // 타일 클래스 결정
    const getTileClass = (tile) => {
        const classes = ['map-tile', `tile-${tile.type}`];
        if (tile.zone) classes.push(`zone-${tile.zone}`);
        return classes.join(' ');
    };

    // 존 라벨 렌더링
    const renderZoneLabels = () => {
        const labels = [
            { zone: ZONES.MEETING_ROOM_1, text: '🎥 회의실 1', x: 4, y: 1.2 },
            { zone: ZONES.MEETING_ROOM_2, text: '🎥 회의실 2', x: 15, y: 1.2 },
            { zone: ZONES.FOCUS_ZONE, text: '🎧 포커스 존', x: 9.5, y: 9.2 },
            { zone: ZONES.LOUNGE, text: '☕ 라운지', x: 3.5, y: 9.2 },
        ];

        return labels.map((label) => (
            <motion.div
                key={label.zone}
                className={`zone-label ${currentZone === label.zone ? 'active' : ''}`}
                style={{
                    left: label.x * tileSize,
                    top: label.y * tileSize,
                }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                {label.text}
            </motion.div>
        ));
    };

    // 가구 렌더링
    const renderFurniture = () => {
        return furniture.map((item) => (
            <motion.div
                key={item.id}
                className={`furniture furniture-${item.type}`}
                style={{
                    left: item.x * tileSize - item.width / 2,
                    top: item.y * tileSize - item.height / 2,
                    width: item.width,
                    height: item.height,
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.random() * 0.3 }}
            />
        ));
    };

    // 존 경계 하이라이트
    const renderZoneBorders = () => {
        const zoneBorders = [
            { zone: ZONES.MEETING_ROOM_1, x: 2, y: 2, width: 5, height: 4 },
            { zone: ZONES.MEETING_ROOM_2, x: 13, y: 2, width: 5, height: 4 },
            { zone: ZONES.FOCUS_ZONE, x: 7, y: 10, width: 6, height: 4 },
            { zone: ZONES.LOUNGE, x: 2, y: 10, width: 4, height: 4 },
        ];

        return zoneBorders.map((border) => (
            <motion.div
                key={border.zone}
                className={`zone-border zone-border-${border.zone} ${currentZone === border.zone ? 'active' : ''}`}
                style={{
                    left: border.x * tileSize,
                    top: border.y * tileSize,
                    width: border.width * tileSize,
                    height: border.height * tileSize,
                }}
                animate={{
                    boxShadow: currentZone === border.zone
                        ? '0 0 30px rgba(102, 126, 234, 0.5), inset 0 0 30px rgba(102, 126, 234, 0.2)'
                        : '0 0 0 rgba(102, 126, 234, 0)',
                }}
                transition={{ duration: 0.3 }}
            />
        ));
    };

    return (
        <div className="map-container">
            <motion.div
                ref={mapRef}
                className="map"
                style={{
                    width: mapSize.width * tileSize,
                    height: mapSize.height * tileSize,
                    transform: `translate(${-camera.x}px, ${-camera.y}px)`,
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* 타일 그리드 */}
                <div className="map-grid">
                    {map.map((row, y) => (
                        <div key={y} className="map-row">
                            {row.map((tile, x) => (
                                <div
                                    key={`${x}-${y}`}
                                    className={getTileClass(tile)}
                                    style={{
                                        width: tileSize,
                                        height: tileSize,
                                    }}
                                />
                            ))}
                        </div>
                    ))}
                </div>

                {/* 존 경계 */}
                {renderZoneBorders()}

                {/* 가구 */}
                {renderFurniture()}

                {/* 존 라벨 */}
                {renderZoneLabels()}

                {/* 다른 사용자들 */}
                <AnimatePresence>
                    {otherUsers.map((otherUser) => (
                        <Character
                            key={otherUser.id}
                            user={otherUser}
                            tileSize={tileSize}
                            isCurrentUser={false}
                        />
                    ))}
                </AnimatePresence>

                {/* 현재 사용자 */}
                <Character
                    user={user}
                    tileSize={tileSize}
                    isCurrentUser={true}
                />
            </motion.div>

            {/* 미니맵 */}
            <div className="minimap">
                <div className="minimap-content">
                    {map.map((row, y) => (
                        <div key={y} className="minimap-row">
                            {row.map((tile, x) => (
                                <div
                                    key={`mini-${x}-${y}`}
                                    className={`minimap-tile minimap-${tile.type}`}
                                />
                            ))}
                        </div>
                    ))}
                    <div
                        className="minimap-player"
                        style={{
                            left: `${(user.position.x / mapSize.width) * 100}%`,
                            top: `${(user.position.y / mapSize.height) * 100}%`,
                        }}
                    />
                    {otherUsers.map((otherUser) => (
                        <div
                            key={`mini-${otherUser.id}`}
                            className="minimap-other"
                            style={{
                                left: `${(otherUser.position.x / mapSize.width) * 100}%`,
                                top: `${(otherUser.position.y / mapSize.height) * 100}%`,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* 존 입장 알림 */}
            <AnimatePresence>
                {currentZone !== ZONES.LOBBY && (
                    <motion.div
                        className="zone-notification"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        {currentZone === ZONES.MEETING_ROOM_1 && '🎥 회의실 1 입장 - 화상통화가 시작됩니다'}
                        {currentZone === ZONES.MEETING_ROOM_2 && '🎥 회의실 2 입장 - 화상통화가 시작됩니다'}
                        {currentZone === ZONES.FOCUS_ZONE && '🎧 포커스 존 입장 - 집중 모드가 활성화됩니다'}
                        {currentZone === ZONES.LOUNGE && '☕ 라운지 입장 - 자유롭게 대화하세요'}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 이동 안내 */}
            <div className="movement-guide">
                <div className="key-hint">
                    <span>이동</span>
                    <div className="keys">
                        <kbd>W</kbd>
                        <div className="key-row">
                            <kbd>A</kbd>
                            <kbd>S</kbd>
                            <kbd>D</kbd>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Map;
