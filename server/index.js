const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const crypto = require('crypto');

// Use native randomUUID
const uuidv4 = () => crypto.randomUUID();

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST'],
    },
});

// Store connected users
const users = new Map();
const rooms = new Map(); // Meeting rooms

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        users: users.size,
        rooms: rooms.size,
    });
});

io.on('connection', (socket) => {
    console.log(`[${new Date().toISOString()}] User connected: ${socket.id}`);

    // User joins the metaverse
    socket.on('user:join', (userData) => {
        const user = {
            id: socket.id,
            name: userData.name || '익명',
            color: userData.color || 'purple',
            position: userData.position || { x: 576, y: 432 }, // Center of lobby
            zone: 'lobby',
            status: 'online',
            joinedAt: Date.now(),
        };

        users.set(socket.id, user);

        // Notify others about new user
        socket.broadcast.emit('user:joined', user);

        // Send current users to new user
        const otherUsers = Array.from(users.values()).filter(u => u.id !== socket.id);
        socket.emit('users:list', otherUsers);

        console.log(`[JOIN] ${user.name} joined. Total users: ${users.size}`);
    });

    // User moves
    socket.on('user:move', (position) => {
        const user = users.get(socket.id);
        if (user) {
            user.position = position;
            users.set(socket.id, user);

            // Broadcast to others
            socket.broadcast.emit('user:moved', {
                id: socket.id,
                position,
            });
        }
    });

    // User changes zone
    socket.on('user:zone', (zoneData) => {
        const user = users.get(socket.id);
        if (user) {
            const { newZone, oldZone } = zoneData;
            user.zone = newZone;
            users.set(socket.id, user);

            // Handle meeting room logic
            if (newZone === 'meeting-1' || newZone === 'meeting-2') {
                joinMeetingRoom(socket, user, newZone);
            } else if (oldZone === 'meeting-1' || oldZone === 'meeting-2') {
                leaveMeetingRoom(socket, user, oldZone);
            }

            // Notify others
            socket.broadcast.emit('user:zoneChanged', {
                id: socket.id,
                zone: newZone,
            });
        }
    });

    // User updates status
    socket.on('user:status', (status) => {
        const user = users.get(socket.id);
        if (user) {
            user.status = status;
            users.set(socket.id, user);

            socket.broadcast.emit('user:statusChanged', {
                id: socket.id,
                status,
            });
        }
    });

    // WebRTC Signaling
    socket.on('webrtc:offer', ({ targetId, offer }) => {
        io.to(targetId).emit('webrtc:offer', {
            senderId: socket.id,
            offer,
        });
    });

    socket.on('webrtc:answer', ({ targetId, answer }) => {
        io.to(targetId).emit('webrtc:answer', {
            senderId: socket.id,
            answer,
        });
    });

    socket.on('webrtc:ice-candidate', ({ targetId, candidate }) => {
        io.to(targetId).emit('webrtc:ice-candidate', {
            senderId: socket.id,
            candidate,
        });
    });

    // Chat message
    socket.on('chat:message', (message) => {
        const user = users.get(socket.id);
        if (user) {
            const chatMessage = {
                id: uuidv4(),
                userId: socket.id,
                userName: user.name,
                text: message.text,
                timestamp: Date.now(),
                zone: user.zone,
            };

            // Broadcast to users in same zone or globally
            if (message.zone) {
                const usersInZone = Array.from(users.values())
                    .filter(u => u.zone === message.zone)
                    .map(u => u.id);
                usersInZone.forEach(userId => {
                    io.to(userId).emit('chat:message', chatMessage);
                });
            } else {
                io.emit('chat:message', chatMessage);
            }
        }
    });

    // Whiteboard sync
    socket.on('whiteboard:stroke', (strokeData) => {
        const user = users.get(socket.id);
        if (user) {
            // Broadcast to users in same meeting room
            const roomId = user.zone;
            if (roomId === 'meeting-1' || roomId === 'meeting-2') {
                socket.to(roomId).emit('whiteboard:stroke', {
                    ...strokeData,
                    userId: socket.id,
                });
            }
        }
    });

    socket.on('whiteboard:clear', () => {
        const user = users.get(socket.id);
        if (user) {
            const roomId = user.zone;
            if (roomId === 'meeting-1' || roomId === 'meeting-2') {
                socket.to(roomId).emit('whiteboard:clear', { userId: socket.id });
            }
        }
    });

    // Disconnect
    socket.on('disconnect', () => {
        const user = users.get(socket.id);
        if (user) {
            // Leave meeting room if in one
            if (user.zone === 'meeting-1' || user.zone === 'meeting-2') {
                leaveMeetingRoom(socket, user, user.zone);
            }

            users.delete(socket.id);
            socket.broadcast.emit('user:left', socket.id);

            console.log(`[LEAVE] ${user.name} left. Total users: ${users.size}`);
        }
    });
});

// Meeting room helpers
function joinMeetingRoom(socket, user, roomId) {
    socket.join(roomId);

    if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
    }
    rooms.get(roomId).add(socket.id);

    // Notify others in the room
    const roomParticipants = Array.from(rooms.get(roomId));
    io.to(roomId).emit('meeting:participants', {
        roomId,
        participants: roomParticipants.map(id => {
            const u = users.get(id);
            return u ? { id: u.id, name: u.name, color: u.color } : null;
        }).filter(Boolean),
    });

    console.log(`[MEETING] ${user.name} joined ${roomId}. Participants: ${roomParticipants.length}`);
}

function leaveMeetingRoom(socket, user, roomId) {
    socket.leave(roomId);

    if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.id);

        if (rooms.get(roomId).size === 0) {
            rooms.delete(roomId);
        } else {
            // Notify others in the room
            const roomParticipants = Array.from(rooms.get(roomId));
            io.to(roomId).emit('meeting:participants', {
                roomId,
                participants: roomParticipants.map(id => {
                    const u = users.get(id);
                    return u ? { id: u.id, name: u.name, color: u.color } : null;
                }).filter(Boolean),
            });
        }
    }

    // Notify about leaving for WebRTC cleanup
    socket.to(roomId).emit('meeting:userLeft', {
        roomId,
        userId: socket.id
    });

    console.log(`[MEETING] ${user.name} left ${roomId}`);
}

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║              MetaOffice Signaling Server                  ║
║═══════════════════════════════════════════════════════════║
║  🚀 Server running on http://localhost:${PORT}              ║
║  📡 WebSocket ready for connections                       ║
║  🎥 WebRTC signaling enabled                              ║
╚═══════════════════════════════════════════════════════════╝
  `);
});
