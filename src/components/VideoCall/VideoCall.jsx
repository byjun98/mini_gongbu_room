import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import useWebRTC from '../../hooks/useWebRTC';
import './VideoCall.css';

const VideoCall = () => {
    const localVideoRef = useRef(null);
    const [isExpanded, setIsExpanded] = useState(true);

    const {
        user,
        videoCall,
        toggleAudio,
        toggleVideo,
        toggleScreenShare,
        setVideoCallActive,
    } = useStore();

    const { isActive, roomId, participants, isAudioEnabled, isVideoEnabled, isScreenSharing } = videoCall;

    // WebRTC Hook
    const {
        localStream,
        remoteStreams,
        isConnecting,
        error,
        toggleAudio: rtcToggleAudio,
        toggleVideo: rtcToggleVideo,
    } = useWebRTC(roomId, isActive);

    // Connect local video to element
    useEffect(() => {
        if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream]);

    // Handle audio toggle
    const handleToggleAudio = () => {
        toggleAudio();
        rtcToggleAudio(!isAudioEnabled);
    };

    // Handle video toggle
    const handleToggleVideo = () => {
        toggleVideo();
        rtcToggleVideo(!isVideoEnabled);
    };

    // Handle screen share
    const handleScreenShare = async () => {
        if (!isScreenSharing) {
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: { cursor: 'always' },
                    audio: true,
                });
                toggleScreenShare();
                // TODO: Replace video track with screen share
            } catch (error) {
                console.error('Screen sharing failed:', error);
            }
        } else {
            toggleScreenShare();
        }
    };

    // Handle leave call
    const handleLeaveCall = () => {
        setVideoCallActive(false, null);
    };

    const getRoomName = () => {
        if (roomId === 'meeting-1') return '회의실 1';
        if (roomId === 'meeting-2') return '회의실 2';
        return '화상통화';
    };

    // Combine local and remote participants for grid
    const allStreams = [
        { id: 'local', stream: localStream, name: user.name, isLocal: true },
        ...Object.entries(remoteStreams).map(([peerId, stream]) => ({
            id: peerId,
            stream,
            name: participants.find(p => p.id === peerId)?.name || '참가자',
            isLocal: false,
        })),
    ];

    const getGridClass = () => {
        const count = allStreams.length;
        if (count === 1) return 'video-grid-1';
        if (count === 2) return 'video-grid-2';
        if (count <= 4) return 'video-grid-4';
        return 'video-grid-many';
    };

    if (!isActive) return null;

    return (
        <AnimatePresence>
            <motion.div
                className={`video-call-panel ${isExpanded ? 'expanded' : 'minimized'}`}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
                {/* Header */}
                <div className="video-call-header">
                    <div className="video-call-info">
                        <div className="room-indicator">
                            <span className="live-dot" />
                            <span className="room-name">🎥 {getRoomName()}</span>
                        </div>
                        <span className="participant-count">
                            {isConnecting ? '연결 중...' : `${allStreams.length}명 참여중`}
                        </span>
                    </div>
                    <div className="video-call-actions">
                        <button
                            className="btn btn-icon btn-secondary"
                            onClick={() => setIsExpanded(!isExpanded)}
                        >
                            {isExpanded ? '−' : '□'}
                        </button>
                    </div>
                </div>

                {isExpanded && (
                    <>
                        {/* Error Message */}
                        {error && (
                            <div className="video-error">
                                ⚠️ {error}
                            </div>
                        )}

                        {/* Video Grid */}
                        <div className={`video-grid ${getGridClass()}`}>
                            {/* Local Video */}
                            <motion.div
                                className="video-tile local-video"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.1 }}
                            >
                                <video
                                    ref={localVideoRef}
                                    autoPlay
                                    muted
                                    playsInline
                                    className={!isVideoEnabled ? 'video-off' : ''}
                                />
                                {!isVideoEnabled && (
                                    <div className="video-off-overlay">
                                        <div className="avatar avatar-lg">
                                            {user.name?.slice(0, 2).toUpperCase() || '나'}
                                        </div>
                                    </div>
                                )}
                                <div className="video-tile-info">
                                    <span className="participant-name">
                                        {user.name || '나'} (나)
                                    </span>
                                    <div className="media-status">
                                        {!isAudioEnabled && <span className="status-icon muted">🔇</span>}
                                        {!isVideoEnabled && <span className="status-icon video-off">📷</span>}
                                    </div>
                                </div>
                                {isScreenSharing && (
                                    <div className="screen-share-badge">
                                        <span>🖥️ 화면 공유중</span>
                                    </div>
                                )}
                            </motion.div>

                            {/* Remote Videos */}
                            {Object.entries(remoteStreams).map(([peerId, stream], index) => (
                                <RemoteVideo
                                    key={peerId}
                                    peerId={peerId}
                                    stream={stream}
                                    name={participants.find(p => p.id === peerId)?.name || '참가자'}
                                    delay={0.1 * (index + 1)}
                                />
                            ))}
                        </div>

                        {/* Controls */}
                        <div className="video-call-controls">
                            <motion.button
                                className={`control-btn ${!isAudioEnabled ? 'off' : ''}`}
                                onClick={handleToggleAudio}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isAudioEnabled ? '🎤' : '🔇'}
                                <span className="control-label">{isAudioEnabled ? '음소거' : '음소거 해제'}</span>
                            </motion.button>

                            <motion.button
                                className={`control-btn ${!isVideoEnabled ? 'off' : ''}`}
                                onClick={handleToggleVideo}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isVideoEnabled ? '📹' : '📷'}
                                <span className="control-label">{isVideoEnabled ? '카메라 끄기' : '카메라 켜기'}</span>
                            </motion.button>

                            <motion.button
                                className={`control-btn ${isScreenSharing ? 'active' : ''}`}
                                onClick={handleScreenShare}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                🖥️
                                <span className="control-label">화면 공유</span>
                            </motion.button>

                            <motion.button
                                className="control-btn leave"
                                onClick={handleLeaveCall}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                📞
                                <span className="control-label">나가기</span>
                            </motion.button>
                        </div>
                    </>
                )}
            </motion.div>
        </AnimatePresence>
    );
};

// Separate component for remote video to properly handle stream attachment
const RemoteVideo = ({ peerId, stream, name, delay }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <motion.div
            className="video-tile remote-video"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay }}
        >
            <video
                ref={videoRef}
                autoPlay
                playsInline
            />
            <div className="video-tile-info">
                <span className="participant-name">{name}</span>
            </div>
        </motion.div>
    );
};

export default VideoCall;
