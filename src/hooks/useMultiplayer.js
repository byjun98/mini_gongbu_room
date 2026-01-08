import { useEffect, useCallback, useRef } from 'react';
import useStore from '../store/useStore';
import socketService from '../utils/socketService';

export const useMultiplayer = (isConnected, userData) => {
    const throttleRef = useRef(null);
    const lastPositionRef = useRef({ x: 0, y: 0 });

    const {
        otherUsers,
        addOtherUser,
        removeOtherUser,
        updateOtherUser,
        addChatMessage,
    } = useStore();

    // Connect to server
    const connect = useCallback(async () => {
        if (!userData?.name) return false;

        try {
            await socketService.connect({
                name: userData.name,
                color: userData.color || 'purple',
                position: userData.position || { x: 576, y: 432 },
            });
            return true;
        } catch (err) {
            console.error('[Multiplayer] Failed to connect:', err);
            return false;
        }
    }, [userData]);

    // Disconnect from server
    const disconnect = useCallback(() => {
        socketService.disconnect();
    }, []);

    // Send position update (throttled)
    const sendPosition = useCallback((position) => {
        // Throttle to ~20 updates per second
        const now = Date.now();
        if (throttleRef.current && now - throttleRef.current < 50) {
            return;
        }

        // Only send if position changed significantly
        const dx = Math.abs(position.x - lastPositionRef.current.x);
        const dy = Math.abs(position.y - lastPositionRef.current.y);

        if (dx > 2 || dy > 2) {
            socketService.sendMove(position);
            lastPositionRef.current = position;
            throttleRef.current = now;
        }
    }, []);

    // Send zone change
    const sendZoneChange = useCallback((newZone, oldZone) => {
        socketService.sendZoneChange(newZone, oldZone);
    }, []);

    // Send chat message
    const sendChat = useCallback((text, zone = null) => {
        socketService.sendChatMessage(text, zone);
    }, []);

    // Setup socket event listeners
    useEffect(() => {
        if (!isConnected) return;

        // Handle receiving list of current users
        const handleUsersList = (users) => {
            console.log('[Multiplayer] Received users list:', users.length);
            users.forEach(user => {
                addOtherUser(user);
            });
        };

        // Handle new user joining
        const handleUserJoined = (user) => {
            console.log('[Multiplayer] User joined:', user.name);
            addOtherUser(user);
        };

        // Handle user leaving
        const handleUserLeft = (userId) => {
            console.log('[Multiplayer] User left:', userId);
            removeOtherUser(userId);
        };

        // Handle user movement
        const handleUserMoved = ({ id, position }) => {
            updateOtherUser(id, { position });
        };

        // Handle zone changes
        const handleZoneChanged = ({ id, zone }) => {
            updateOtherUser(id, { zone });
        };

        // Handle status changes
        const handleStatusChanged = ({ id, status }) => {
            updateOtherUser(id, { status });
        };

        // Handle chat messages
        const handleChatMessage = (message) => {
            addChatMessage({
                userId: message.userId,
                userName: message.userName,
                text: message.text,
                zone: message.zone,
            });
        };

        // Register listeners
        socketService.on('users:list', handleUsersList);
        socketService.on('user:joined', handleUserJoined);
        socketService.on('user:left', handleUserLeft);
        socketService.on('user:moved', handleUserMoved);
        socketService.on('user:zoneChanged', handleZoneChanged);
        socketService.on('user:statusChanged', handleStatusChanged);
        socketService.on('chat:message', handleChatMessage);

        return () => {
            socketService.off('users:list', handleUsersList);
            socketService.off('user:joined', handleUserJoined);
            socketService.off('user:left', handleUserLeft);
            socketService.off('user:moved', handleUserMoved);
            socketService.off('user:zoneChanged', handleZoneChanged);
            socketService.off('user:statusChanged', handleStatusChanged);
            socketService.off('chat:message', handleChatMessage);
        };
    }, [isConnected, addOtherUser, removeOtherUser, updateOtherUser, addChatMessage]);

    return {
        connect,
        disconnect,
        sendPosition,
        sendZoneChange,
        sendChat,
        otherUsers,
        isConnected: socketService.getConnectionState().connected,
        socketId: socketService.getSocketId(),
    };
};

export default useMultiplayer;
