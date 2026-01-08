import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './LoginModal.css';

const AVATAR_COLORS = [
    { id: 1, gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { id: 2, gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
    { id: 3, gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
    { id: 4, gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
    { id: 5, gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
    { id: 6, gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' },
];

const LoginModal = ({ isOpen, onLogin }) => {
    const [name, setName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_COLORS[0]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        }

        setIsLoading(true);

        // 간단한 로딩 시뮬레이션
        await new Promise(resolve => setTimeout(resolve, 500));

        onLogin({
            name: name.trim(),
            avatarGradient: selectedAvatar.gradient,
        });

        setIsLoading(false);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="login-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* Ambient Background */}
                <div className="ambient-bg">
                    <motion.div
                        className="ambient-orb ambient-orb-1"
                        animate={{
                            x: [0, 50, 0],
                            y: [0, -30, 0],
                        }}
                        transition={{
                            duration: 10,
                            repeat: Infinity,
                            repeatType: 'reverse',
                        }}
                    />
                    <motion.div
                        className="ambient-orb ambient-orb-2"
                        animate={{
                            x: [0, -40, 0],
                            y: [0, 40, 0],
                        }}
                        transition={{
                            duration: 12,
                            repeat: Infinity,
                            repeatType: 'reverse',
                        }}
                    />
                    <motion.div
                        className="ambient-orb ambient-orb-3"
                        animate={{
                            scale: [1, 1.2, 1],
                        }}
                        transition={{
                            duration: 8,
                            repeat: Infinity,
                            repeatType: 'reverse',
                        }}
                    />
                </div>

                <motion.div
                    className="login-modal"
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 30, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                >
                    {/* Header */}
                    <div className="login-header">
                        <motion.div
                            className="login-logo"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring' }}
                        >
                            🏠
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            MetaOffice
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            AI 기반 메타버스 오피스 & 스터디 플랫폼
                        </motion.p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="login-form">
                        {/* Name Input */}
                        <motion.div
                            className="form-group"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <label htmlFor="name">닉네임</label>
                            <input
                                id="name"
                                type="text"
                                className="input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="이름을 입력하세요"
                                maxLength={20}
                                autoFocus
                            />
                        </motion.div>

                        {/* Avatar Selection */}
                        <motion.div
                            className="form-group"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <label>아바타 색상</label>
                            <div className="avatar-selection">
                                {AVATAR_COLORS.map((avatar, index) => (
                                    <motion.button
                                        key={avatar.id}
                                        type="button"
                                        className={`avatar-option ${selectedAvatar.id === avatar.id ? 'selected' : ''}`}
                                        style={{ background: avatar.gradient }}
                                        onClick={() => setSelectedAvatar(avatar)}
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.6 + index * 0.05 }}
                                        whileHover={{ scale: 1.15 }}
                                        whileTap={{ scale: 0.95 }}
                                    />
                                ))}
                            </div>
                        </motion.div>

                        {/* Preview */}
                        <motion.div
                            className="avatar-preview"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                        >
                            <div
                                className="preview-avatar"
                                style={{ background: selectedAvatar.gradient }}
                            >
                                {name ? name.slice(0, 2).toUpperCase() : '?'}
                            </div>
                            <span className="preview-name">{name || '닉네임'}</span>
                        </motion.div>

                        {/* Submit */}
                        <motion.button
                            type="submit"
                            className="btn btn-primary login-btn"
                            disabled={!name.trim() || isLoading}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {isLoading ? (
                                <span className="loading-spinner" />
                            ) : (
                                <>
                                    <span>입장하기</span>
                                    <span>→</span>
                                </>
                            )}
                        </motion.button>
                    </form>

                    {/* Features */}
                    <motion.div
                        className="login-features"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                    >
                        <div className="feature">
                            <span>🎥</span>
                            <span>공간 기반 화상회의</span>
                        </div>
                        <div className="feature">
                            <span>🤖</span>
                            <span>AI 회의록</span>
                        </div>
                        <div className="feature">
                            <span>🎧</span>
                            <span>Lo-Fi 집중모드</span>
                        </div>
                    </motion.div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default LoginModal;
