import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useStore from '../../store/useStore';
import './Header.css';

const Header = ({ onOpenSettings }) => {
    const {
        user,
        currentZone,
        otherUsers,
        videoCall,
        chat,
        setChatOpen,
        toggleSettings,
        toggleUserList,
    } = useStore();

    const getZoneDisplay = () => {
        const zones = {
            'lobby': { name: '로비', color: '#667eea' },
            'meeting-1': { name: '회의실 1', color: '#667eea' },
            'meeting-2': { name: '회의실 2', color: '#667eea' },
            'focus': { name: '포커스 존', color: '#00d9a5' },
            'lounge': { name: '라운지', color: '#f093fb' },
        };
        return zones[currentZone] || zones['lobby'];
    };

    const zone = getZoneDisplay();

    return (
        <header className="header">
            <div className="header-left">
                {/* Logo */}
                <motion.div
                    className="logo"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <span className="logo-icon">🏠</span>
                    <span className="logo-text">MetaOffice</span>
                </motion.div>

                {/* Current Zone */}
                <motion.div
                    className="current-zone"
                    style={{ borderColor: zone.color }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <span
                        className="zone-dot"
                        style={{ backgroundColor: zone.color }}
                    />
                    <span>{zone.name}</span>
                </motion.div>
            </div>

            <div className="header-center">
                {/* Online Users Count */}
                <div className="online-users">
                    <span className="online-icon">👥</span>
                    <span className="online-count">{otherUsers.length + 1} 온라인</span>
                </div>

                {/* Call Status */}
                {videoCall.isActive && (
                    <motion.div
                        className="call-status"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <span className="call-dot" />
                        <span>화상통화 중</span>
                    </motion.div>
                )}
            </div>

            <div className="header-right">
                {/* Quick Actions */}
                <div className="header-actions">
                    {/* Chat */}
                    <motion.button
                        className="header-btn"
                        onClick={() => setChatOpen(!chat.isOpen)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        💬
                        {chat.unreadCount > 0 && (
                            <span className="badge-count">{chat.unreadCount}</span>
                        )}
                    </motion.button>

                    {/* User List */}
                    <motion.button
                        className="header-btn"
                        onClick={toggleUserList}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        👥
                    </motion.button>

                    {/* Settings */}
                    <motion.button
                        className="header-btn"
                        onClick={toggleSettings}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        ⚙️
                    </motion.button>
                </div>

                {/* User Profile */}
                <motion.div
                    className="user-profile"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="user-info">
                        <span className="user-name">{user.name || '익명'}</span>
                        <span className={`user-status status-${user.status}`}>
                            {user.status === 'online' && '온라인'}
                            {user.status === 'busy' && '바쁨'}
                            {user.status === 'focus' && '집중 중'}
                        </span>
                    </div>
                    <div className="user-avatar">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.name} />
                        ) : (
                            <span>{user.name?.slice(0, 2).toUpperCase() || '?'}</span>
                        )}
                    </div>
                </motion.div>
            </div>
        </header>
    );
};

export default Header;
