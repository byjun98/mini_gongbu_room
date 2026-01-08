import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import useLoFiAudio from '../../hooks/useLoFiAudio';
import './FocusZone.css';

const TIMER_PRESETS = [
    { minutes: 25, label: '뽀모도로' },
    { minutes: 45, label: '집중 세션' },
    { minutes: 60, label: '1시간' },
    { minutes: 90, label: '딥 워크' },
];

const FocusZone = () => {
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const {
        focusMode,
        setFocusModeActive,
        setFocusAudio,
        setFocusVolume,
        setFocusTimer,
        updateFocusRemainingTime,
    } = useStore();

    const { isActive, selectedAudio, volume, duration, remainingTime } = focusMode;

    // Lo-Fi Audio Hook
    const {
        currentTrack,
        isPlaying,
        isLoading,
        volume: audioVolume,
        play,
        pause,
        toggle,
        changeTrack,
        setVolume: setAudioVolume,
        getTracks,
    } = useLoFiAudio();

    // Timer logic
    useEffect(() => {
        let interval = null;

        if (isActive && isTimerActive && remainingTime > 0) {
            interval = setInterval(() => {
                updateFocusRemainingTime(remainingTime - 1);
            }, 1000);
        } else if (remainingTime === 0 && isTimerActive) {
            setIsTimerActive(false);
            // Play completion sound and notification
            playCompletionSound();
            showNotification();
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, isTimerActive, remainingTime, updateFocusRemainingTime]);

    // Auto-play music when entering focus zone
    useEffect(() => {
        if (isActive && !isPlaying) {
            play(selectedAudio);
        }

        return () => {
            if (isPlaying) {
                pause();
            }
        };
    }, [isActive]);

    // Request notification permission
    useEffect(() => {
        if (isActive && 'Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, [isActive]);

    const playCompletionSound = () => {
        // Simple beep using Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 880;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.3;

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.5);
    };

    const showNotification = () => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('🎉 집중 세션 완료!', {
                body: '훌륭해요! 잠시 휴식을 취하세요.',
                icon: '🎧',
            });
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleAudioSelect = (audioId) => {
        setFocusAudio(audioId);
        changeTrack(audioId);
        if (!isPlaying) {
            play(audioId);
        }
    };

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value);
        setFocusVolume(newVolume);
        setAudioVolume(newVolume);
    };

    const handleTimerStart = () => {
        setIsTimerActive(!isTimerActive);
    };

    const handleTimerReset = () => {
        setIsTimerActive(false);
        updateFocusRemainingTime(duration);
    };

    const handleTimerPreset = (minutes) => {
        const seconds = minutes * 60;
        setFocusTimer(seconds);
        updateFocusRemainingTime(seconds);
        setIsTimerActive(false);
    };

    const handleExitFocus = () => {
        pause();
        setFocusModeActive(false);
        setIsTimerActive(false);
    };

    const getProgressPercentage = () => {
        return ((duration - remainingTime) / duration) * 100;
    };

    const tracks = getTracks();
    const currentTrackInfo = tracks.find(t => t.id === selectedAudio) || tracks[0];

    if (!isActive) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="focus-zone-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
            >
                {/* Ambient Background */}
                <div className="ambient-bg">
                    <motion.div
                        className="ambient-orb ambient-orb-focus-1"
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
                        className="ambient-orb ambient-orb-focus-2"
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
                </div>

                {/* Main Content */}
                <motion.div
                    className="focus-content"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    {/* Header */}
                    <div className="focus-header">
                        <div className="focus-title">
                            <motion.span
                                className="focus-icon"
                                animate={isPlaying ? { scale: [1, 1.1, 1] } : {}}
                                transition={{ duration: 1, repeat: Infinity }}
                            >
                                🎧
                            </motion.span>
                            <h1>포커스 모드</h1>
                        </div>
                        <p className="focus-subtitle">
                            채팅과 알림이 차단됩니다. 집중에 몰입하세요.
                        </p>
                    </div>

                    {/* Now Playing */}
                    <motion.div
                        className="now-playing"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <span className="now-playing-icon">{currentTrackInfo?.icon}</span>
                        <div className="now-playing-info">
                            <span className="now-playing-label">Now Playing</span>
                            <span className="now-playing-track">{currentTrackInfo?.name}</span>
                        </div>
                        <motion.button
                            className={`play-pause-btn ${isPlaying ? 'playing' : ''}`}
                            onClick={toggle}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {isLoading ? '⏳' : isPlaying ? '⏸️' : '▶️'}
                        </motion.button>
                    </motion.div>

                    {/* Timer Circle */}
                    <motion.div
                        className="timer-container"
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: 'spring' }}
                    >
                        <svg className="timer-svg" viewBox="0 0 200 200">
                            <circle
                                className="timer-bg"
                                cx="100"
                                cy="100"
                                r="90"
                            />
                            <motion.circle
                                className="timer-progress"
                                cx="100"
                                cy="100"
                                r="90"
                                initial={{ strokeDashoffset: 565 }}
                                animate={{
                                    strokeDashoffset: 565 - (565 * getProgressPercentage() / 100),
                                }}
                                transition={{ duration: 0.5 }}
                            />
                        </svg>

                        <div className="timer-display">
                            <motion.span
                                className="timer-time"
                                key={remainingTime}
                                initial={{ scale: 1.1 }}
                                animate={{ scale: 1 }}
                            >
                                {formatTime(remainingTime)}
                            </motion.span>
                            <span className="timer-label">
                                {isTimerActive ? '진행중' : '일시정지'}
                            </span>
                        </div>
                    </motion.div>

                    {/* Timer Controls */}
                    <div className="timer-controls">
                        <motion.button
                            className={`timer-btn ${isTimerActive ? 'pause' : 'play'}`}
                            onClick={handleTimerStart}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {isTimerActive ? '⏸️ 일시정지' : '▶️ 시작'}
                        </motion.button>
                        <motion.button
                            className="timer-btn reset"
                            onClick={handleTimerReset}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            🔄 리셋
                        </motion.button>
                    </div>

                    {/* Timer Presets */}
                    <div className="timer-presets">
                        {TIMER_PRESETS.map((preset) => (
                            <motion.button
                                key={preset.minutes}
                                className={`preset-btn ${duration === preset.minutes * 60 ? 'active' : ''}`}
                                onClick={() => handleTimerPreset(preset.minutes)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {preset.label}
                            </motion.button>
                        ))}
                    </div>

                    {/* Audio Selection */}
                    <div className="audio-section">
                        <h3 className="section-title">🎵 배경 음악</h3>
                        <div className="audio-grid">
                            {tracks.map((track) => (
                                <motion.button
                                    key={track.id}
                                    className={`audio-btn ${selectedAudio === track.id ? 'active' : ''}`}
                                    onClick={() => handleAudioSelect(track.id)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <span className="audio-icon">{track.icon}</span>
                                    <span className="audio-name">{track.name}</span>
                                    {selectedAudio === track.id && isPlaying && (
                                        <motion.span
                                            className="audio-playing-indicator"
                                            animate={{ opacity: [0.5, 1, 0.5] }}
                                            transition={{ duration: 1.5, repeat: Infinity }}
                                        >
                                            ♪
                                        </motion.span>
                                    )}
                                </motion.button>
                            ))}
                        </div>

                        {/* Volume Control */}
                        <div className="volume-control">
                            <span className="volume-icon">{volume > 0.5 ? '🔊' : volume > 0 ? '🔉' : '🔇'}</span>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.01"
                                value={volume}
                                onChange={handleVolumeChange}
                                className="volume-slider"
                            />
                            <span className="volume-value">{Math.round(volume * 100)}%</span>
                        </div>
                    </div>

                    {/* Music Visualizer */}
                    <motion.div
                        className="visualizer"
                        animate={{
                            opacity: isPlaying ? 1 : 0.3,
                        }}
                    >
                        {[...Array(12)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="visualizer-bar"
                                animate={{
                                    height: isPlaying ? [10, Math.random() * 35 + 5, 10] : 5,
                                }}
                                transition={{
                                    duration: 0.4 + Math.random() * 0.4,
                                    repeat: Infinity,
                                    repeatType: 'reverse',
                                }}
                            />
                        ))}
                    </motion.div>

                    {/* Exit Button */}
                    <motion.button
                        className="exit-focus-btn"
                        onClick={handleExitFocus}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        포커스 존 나가기
                    </motion.button>
                </motion.div>

                {/* Cozy Room Decorations */}
                <div className="room-decorations">
                    <motion.div
                        className="decoration plant"
                        animate={{ y: [0, -5, 0], rotate: [0, 2, -2, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                    >
                        🪴
                    </motion.div>
                    <motion.div
                        className="decoration lamp"
                        animate={{ opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        💡
                    </motion.div>
                    <motion.div
                        className="decoration book"
                        initial={{ rotate: -5 }}
                    >
                        📚
                    </motion.div>
                    <motion.div
                        className="decoration coffee"
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 5, repeat: Infinity }}
                    >
                        ☕
                    </motion.div>
                    <motion.div
                        className="decoration cat"
                        animate={{
                            y: [0, -2, 0],
                            rotate: [-5, 5, -5],
                        }}
                        transition={{ duration: 6, repeat: Infinity }}
                    >
                        🐱
                    </motion.div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default FocusZone;
