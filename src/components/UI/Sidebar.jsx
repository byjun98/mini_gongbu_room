import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore, { ZONES } from '../../store/useStore';
import './Sidebar.css';

const Sidebar = () => {
    const {
        user,
        currentZone,
        ui,
        toggleSidebar,
        setWhiteboardOpen,
        setUserPosition,
        setUser,
    } = useStore();

    const { isSidebarOpen } = ui;

    const quickActions = [
        {
            id: 'meeting1',
            icon: '🎥',
            label: '회의실 1',
            zone: ZONES.MEETING_ROOM_1,
            position: { x: 4, y: 3.5 },
            color: '#667eea',
        },
        {
            id: 'meeting2',
            icon: '📹',
            label: '회의실 2',
            zone: ZONES.MEETING_ROOM_2,
            position: { x: 15, y: 3.5 },
            color: '#764ba2',
        },
        {
            id: 'focus',
            icon: '🎧',
            label: '포커스 존',
            zone: ZONES.FOCUS_ZONE,
            position: { x: 9.5, y: 11.5 },
            color: '#00d9a5',
        },
        {
            id: 'lounge',
            icon: '☕',
            label: '라운지',
            zone: ZONES.LOUNGE,
            position: { x: 3.5, y: 11.5 },
            color: '#f093fb',
        },
    ];

    const tools = [
        { id: 'whiteboard', icon: '📋', label: '화이트보드', action: () => setWhiteboardOpen(true) },
        { id: 'screen', icon: '🖥️', label: '화면공유', action: () => { } },
        { id: 'emoji', icon: '😊', label: '이모지', action: () => { } },
    ];

    const statusOptions = [
        { value: 'online', label: '온라인', color: '#00d9a5' },
        { value: 'busy', label: '바쁨', color: '#ff6b6b' },
        { value: 'focus', label: '집중 중', color: '#4facfe' },
    ];

    const handleQuickTravel = (action) => {
        setUserPosition(action.position.x, action.position.y);
    };

    const handleStatusChange = (status) => {
        setUser({ status });
    };

    return (
        <>
            {/* Toggle Button (always visible) */}
            <motion.button
                className="sidebar-toggle"
                onClick={toggleSidebar}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                style={{
                    left: isSidebarOpen ? '80px' : '10px',
                }}
            >
                {isSidebarOpen ? '◀' : '▶'}
            </motion.button>

            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.aside
                        className="sidebar"
                        initial={{ x: -80, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -80, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                        {/* Quick Travel */}
                        <div className="sidebar-section">
                            <span className="section-title">바로가기</span>
                            <div className="quick-actions">
                                {quickActions.map((action) => (
                                    <motion.button
                                        key={action.id}
                                        className={`sidebar-btn ${currentZone === action.zone ? 'active' : ''}`}
                                        style={{
                                            '--btn-color': action.color,
                                        }}
                                        onClick={() => handleQuickTravel(action)}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        title={action.label}
                                    >
                                        <span className="btn-icon">{action.icon}</span>
                                        <span className="btn-tooltip">{action.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Tools */}
                        <div className="sidebar-section">
                            <span className="section-title">도구</span>
                            <div className="tool-actions">
                                {tools.map((tool) => (
                                    <motion.button
                                        key={tool.id}
                                        className="sidebar-btn"
                                        onClick={tool.action}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        title={tool.label}
                                    >
                                        <span className="btn-icon">{tool.icon}</span>
                                        <span className="btn-tooltip">{tool.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Status */}
                        <div className="sidebar-section status-section">
                            <span className="section-title">상태</span>
                            <div className="status-options">
                                {statusOptions.map((option) => (
                                    <motion.button
                                        key={option.value}
                                        className={`status-btn ${user.status === option.value ? 'active' : ''}`}
                                        style={{
                                            '--status-color': option.color,
                                        }}
                                        onClick={() => handleStatusChange(option.value)}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <span
                                            className="status-indicator"
                                            style={{ backgroundColor: option.color }}
                                        />
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>
        </>
    );
};

export default Sidebar;
