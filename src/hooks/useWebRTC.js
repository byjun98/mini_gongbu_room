import { useEffect, useRef, useCallback, useState } from 'react';
import useStore from '../store/useStore';
import socketService from '../utils/socketService';

// ICE servers for NAT traversal
const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
    ],
};

export const useWebRTC = (roomId, isActive) => {
    const peerConnections = useRef(new Map());
    const localStreamRef = useRef(null);
    const [remoteStreams, setRemoteStreams] = useState({});
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);

    const {
        setLocalStream,
        addRemoteStream,
        removeRemoteStream,
        videoCall,
    } = useStore();

    // Initialize local media stream
    const initLocalStream = useCallback(async () => {
        if (localStreamRef.current) {
            return localStreamRef.current;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280, max: 1920 },
                    height: { ideal: 720, max: 1080 },
                    facingMode: 'user',
                },
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                },
            });

            localStreamRef.current = stream;
            setLocalStream(stream);
            return stream;
        } catch (err) {
            console.error('[WebRTC] Failed to get local stream:', err);

            // Try audio only
            try {
                const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                localStreamRef.current = audioStream;
                setLocalStream(audioStream);
                return audioStream;
            } catch (audioErr) {
                console.error('[WebRTC] Failed to get audio:', audioErr);
                setError('카메라/마이크 접근이 거부되었습니다');
                return null;
            }
        }
    }, [setLocalStream]);

    // Create peer connection for a specific user
    const createPeerConnection = useCallback(async (targetId, isInitiator) => {
        console.log(`[WebRTC] Creating peer connection to ${targetId}, initiator: ${isInitiator}`);

        const pc = new RTCPeerConnection(ICE_SERVERS);
        peerConnections.current.set(targetId, pc);

        // Add local tracks
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => {
                pc.addTrack(track, localStreamRef.current);
            });
        }

        // Handle ICE candidates
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socketService.sendIceCandidate(targetId, event.candidate);
            }
        };

        // Handle connection state changes
        pc.onconnectionstatechange = () => {
            console.log(`[WebRTC] Connection state with ${targetId}:`, pc.connectionState);

            if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
                cleanupPeerConnection(targetId);
            }
        };

        // Handle incoming tracks
        pc.ontrack = (event) => {
            console.log(`[WebRTC] Received track from ${targetId}`);
            const [remoteStream] = event.streams;

            setRemoteStreams(prev => ({
                ...prev,
                [targetId]: remoteStream,
            }));
            addRemoteStream(targetId, remoteStream);
        };

        // If initiator, create and send offer
        if (isInitiator) {
            try {
                const offer = await pc.createOffer({
                    offerToReceiveAudio: true,
                    offerToReceiveVideo: true,
                });
                await pc.setLocalDescription(offer);
                socketService.sendOffer(targetId, offer);
            } catch (err) {
                console.error('[WebRTC] Failed to create offer:', err);
            }
        }

        return pc;
    }, [addRemoteStream]);

    // Handle incoming offer
    const handleOffer = useCallback(async ({ senderId, offer }) => {
        console.log(`[WebRTC] Received offer from ${senderId}`);

        let pc = peerConnections.current.get(senderId);
        if (!pc) {
            pc = await createPeerConnection(senderId, false);
        }

        try {
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socketService.sendAnswer(senderId, answer);
        } catch (err) {
            console.error('[WebRTC] Failed to handle offer:', err);
        }
    }, [createPeerConnection]);

    // Handle incoming answer
    const handleAnswer = useCallback(async ({ senderId, answer }) => {
        console.log(`[WebRTC] Received answer from ${senderId}`);

        const pc = peerConnections.current.get(senderId);
        if (pc) {
            try {
                await pc.setRemoteDescription(new RTCSessionDescription(answer));
            } catch (err) {
                console.error('[WebRTC] Failed to handle answer:', err);
            }
        }
    }, []);

    // Handle incoming ICE candidate
    const handleIceCandidate = useCallback(async ({ senderId, candidate }) => {
        const pc = peerConnections.current.get(senderId);
        if (pc && candidate) {
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (err) {
                console.error('[WebRTC] Failed to add ICE candidate:', err);
            }
        }
    }, []);

    // Cleanup peer connection
    const cleanupPeerConnection = useCallback((targetId) => {
        const pc = peerConnections.current.get(targetId);
        if (pc) {
            pc.close();
            peerConnections.current.delete(targetId);
        }

        setRemoteStreams(prev => {
            const newStreams = { ...prev };
            delete newStreams[targetId];
            return newStreams;
        });
        removeRemoteStream(targetId);
    }, [removeRemoteStream]);

    // Cleanup all connections
    const cleanupAllConnections = useCallback(() => {
        peerConnections.current.forEach((pc, id) => {
            pc.close();
        });
        peerConnections.current.clear();
        setRemoteStreams({});

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
            setLocalStream(null);
        }
    }, [setLocalStream]);

    // Toggle audio
    const toggleAudio = useCallback((enabled) => {
        if (localStreamRef.current) {
            localStreamRef.current.getAudioTracks().forEach(track => {
                track.enabled = enabled;
            });
        }
    }, []);

    // Toggle video
    const toggleVideo = useCallback((enabled) => {
        if (localStreamRef.current) {
            localStreamRef.current.getVideoTracks().forEach(track => {
                track.enabled = enabled;
            });
        }
    }, []);

    // Effect: Setup WebRTC when entering a meeting room
    useEffect(() => {
        if (!isActive || !roomId) {
            cleanupAllConnections();
            return;
        }

        const setupWebRTC = async () => {
            setIsConnecting(true);
            setError(null);

            // Get local stream
            const stream = await initLocalStream();
            if (!stream) {
                setIsConnecting(false);
                return;
            }

            // Setup socket listeners for WebRTC signaling
            socketService.on('webrtc:offer', handleOffer);
            socketService.on('webrtc:answer', handleAnswer);
            socketService.on('webrtc:ice-candidate', handleIceCandidate);

            // Handle when someone joins the meeting
            socketService.on('meeting:participants', ({ participants }) => {
                participants.forEach(participant => {
                    if (participant.id !== socketService.getSocketId()) {
                        if (!peerConnections.current.has(participant.id)) {
                            // We're the newer participant, wait for offer
                            // Or if our ID is "greater", we initiate
                            const shouldInitiate = socketService.getSocketId() > participant.id;
                            if (shouldInitiate) {
                                createPeerConnection(participant.id, true);
                            }
                        }
                    }
                });
            });

            // Handle when someone leaves
            socketService.on('meeting:userLeft', ({ userId }) => {
                cleanupPeerConnection(userId);
            });

            setIsConnecting(false);
        };

        setupWebRTC();

        return () => {
            socketService.off('webrtc:offer', handleOffer);
            socketService.off('webrtc:answer', handleAnswer);
            socketService.off('webrtc:ice-candidate', handleIceCandidate);
            socketService.off('meeting:participants');
            socketService.off('meeting:userLeft');
            cleanupAllConnections();
        };
    }, [isActive, roomId, initLocalStream, handleOffer, handleAnswer, handleIceCandidate, createPeerConnection, cleanupPeerConnection, cleanupAllConnections]);

    return {
        localStream: localStreamRef.current,
        remoteStreams,
        isConnecting,
        error,
        toggleAudio,
        toggleVideo,
        cleanupAllConnections,
    };
};

export default useWebRTC;
