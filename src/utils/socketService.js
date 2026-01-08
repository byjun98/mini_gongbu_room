import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

class SocketService {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.listeners = new Map();
    }

    connect(userData) {
        if (this.socket?.connected) {
            console.log('[Socket] Already connected');
            return Promise.resolve(this.socket);
        }

        return new Promise((resolve, reject) => {
            this.socket = io(SOCKET_URL, {
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionAttempts: this.maxReconnectAttempts,
                reconnectionDelay: 1000,
            });

            this.socket.on('connect', () => {
                console.log('[Socket] Connected:', this.socket.id);
                this.isConnected = true;
                this.reconnectAttempts = 0;

                // Join with user data
                if (userData) {
                    this.emit('user:join', userData);
                }

                resolve(this.socket);
            });

            this.socket.on('disconnect', (reason) => {
                console.log('[Socket] Disconnected:', reason);
                this.isConnected = false;
            });

            this.socket.on('connect_error', (error) => {
                console.error('[Socket] Connection error:', error);
                this.reconnectAttempts++;

                if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                    reject(new Error('Failed to connect to server'));
                }
            });

            // Setup timeout
            setTimeout(() => {
                if (!this.isConnected) {
                    reject(new Error('Connection timeout'));
                }
            }, 10000);
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
            this.listeners.clear();
        }
    }

    emit(event, data) {
        if (this.socket?.connected) {
            this.socket.emit(event, data);
        } else {
            console.warn('[Socket] Not connected, cannot emit:', event);
        }
    }

    on(event, callback) {
        if (this.socket) {
            this.socket.on(event, callback);

            // Track listeners for cleanup
            if (!this.listeners.has(event)) {
                this.listeners.set(event, new Set());
            }
            this.listeners.get(event).add(callback);
        }
    }

    off(event, callback) {
        if (this.socket) {
            this.socket.off(event, callback);

            if (this.listeners.has(event)) {
                this.listeners.get(event).delete(callback);
            }
        }
    }

    // User actions
    sendMove(position) {
        this.emit('user:move', position);
    }

    sendZoneChange(newZone, oldZone) {
        this.emit('user:zone', { newZone, oldZone });
    }

    sendStatus(status) {
        this.emit('user:status', status);
    }

    // WebRTC signaling
    sendOffer(targetId, offer) {
        this.emit('webrtc:offer', { targetId, offer });
    }

    sendAnswer(targetId, answer) {
        this.emit('webrtc:answer', { targetId, answer });
    }

    sendIceCandidate(targetId, candidate) {
        this.emit('webrtc:ice-candidate', { targetId, candidate });
    }

    // Chat
    sendChatMessage(text, zone = null) {
        this.emit('chat:message', { text, zone });
    }

    // Whiteboard
    sendWhiteboardStroke(strokeData) {
        this.emit('whiteboard:stroke', strokeData);
    }

    sendWhiteboardClear() {
        this.emit('whiteboard:clear');
    }

    // Getters
    getSocketId() {
        return this.socket?.id;
    }

    getConnectionState() {
        return {
            connected: this.isConnected,
            socketId: this.socket?.id,
        };
    }
}

// Singleton instance
const socketService = new SocketService();
export default socketService;
