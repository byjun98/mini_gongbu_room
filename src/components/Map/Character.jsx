import React from 'react';
import { motion } from 'framer-motion';
import './Character.css';

const Character = ({ user, tileSize, isCurrentUser }) => {
    const getAvatarColor = (name) => {
        const colors = [
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name.slice(0, 2).toUpperCase();
    };

    const getDirectionClass = (direction) => {
        const directions = {
            up: 'facing-up',
            down: 'facing-down',
            left: 'facing-left',
            right: 'facing-right',
        };
        return directions[direction] || 'facing-down';
    };

    const getStatusColor = (status) => {
        const statusColors = {
            online: 'var(--accent-green)',
            busy: 'var(--accent-red)',
            focus: 'var(--accent-blue)',
        };
        return statusColors[status] || statusColors.online;
    };

    return (
        <motion.div
            className={`character ${isCurrentUser ? 'current-user' : 'other-user'} ${getDirectionClass(user.direction)}`}
            style={{
                left: user.position.x * tileSize,
                top: user.position.y * tileSize,
                width: tileSize,
                height: tileSize,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
            {/* 캐릭터 그림자 */}
            <div className="character-shadow" />

            {/* 캐릭터 바디 */}
            <motion.div
                className="character-body"
                style={{ background: getAvatarColor(user.name || 'User') }}
                animate={{
                    y: [0, -2, 0],
                }}
                transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    repeatType: 'loop',
                }}
            >
                {/* 캐릭터 얼굴/이니셜 */}
                <div className="character-face">
                    {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="character-avatar" />
                    ) : (
                        <span className="character-initials">{getInitials(user.name)}</span>
                    )}
                </div>

                {/* 방향 표시 (눈) */}
                <div className="character-eyes">
                    <div className="character-eye left" />
                    <div className="character-eye right" />
                </div>
            </motion.div>

            {/* 상태 표시 */}
            <div
                className="character-status"
                style={{ backgroundColor: getStatusColor(user.status) }}
            />

            {/* 이름표 */}
            <motion.div
                className="character-name"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <span>{user.name || '익명'}</span>
                {isCurrentUser && <span className="you-badge">나</span>}
            </motion.div>

            {/* 현재 사용자 하이라이트 */}
            {isCurrentUser && (
                <motion.div
                    className="character-highlight"
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatType: 'loop',
                    }}
                />
            )}

            {/* 포커스 모드 아우라 */}
            {user.status === 'focus' && (
                <motion.div
                    className="focus-aura"
                    animate={{
                        scale: [1, 1.1, 1],
                        opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        repeatType: 'loop',
                    }}
                />
            )}
        </motion.div>
    );
};

export default Character;
