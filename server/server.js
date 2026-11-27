const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../public'));

// Simple storage (no database needed)
let rooms = {};
let users = {};

// Generate room code like: X3_8@A$zL9*k2
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*_-';
    let code = '';
    for (let i = 0; i < 12; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// ==================== API ROUTES ====================

// 1. CREATE ROOM
app.post('/api/create-room', (req, res) => {
    console.log('📝 CREATE ROOM request received');
    console.log('Body:', req.body);
    
    try {
        const { nickname } = req.body;
        
        if (!nickname || nickname.trim().length < 2) {
            return res.json({
                success: false,
                error: 'Nickname must be at least 2 characters'
            });
        }
        
        const roomCode = generateRoomCode();
        
        // Create room
        rooms[roomCode] = {
            id: roomCode,
            name: `${nickname}'s Room`,
            users: [nickname],
            messages: [],
            created: Date.now()
        };
        
        console.log('✅ Room created:', roomCode);
        console.log('Total rooms:', Object.keys(rooms).length);
        
        res.json({
            success: true,
            roomCode: roomCode,
            formattedCode: roomCode,
            message: 'Room created successfully'
        });
        
    } catch (error) {
        console.error('❌ Create room error:', error);
        res.json({
            success: false,
            error: 'Failed to create room'
        });
    }
});

// 2. JOIN ROOM
app.post('/api/join-room', (req, res) => {
    console.log('📝 JOIN ROOM request received');
    console.log('Body:', req.body);
    
    try {
        const { roomCode, nickname } = req.body;
        
        if (!roomCode || !nickname) {
            return res.json({
                success: false,
                error: 'Room code and nickname required'
            });
        }
        
        const cleanCode = roomCode.toUpperCase().trim();
        console.log('🔍 Looking for room:', cleanCode);
        console.log('Available rooms:', Object.keys(rooms));
        
        if (!rooms[cleanCode]) {
            console.log('❌ Room not found:', cleanCode);
            return res.json({
                success: false,
                error: 'Room not found. Please check the code.'
            });
        }
        
        console.log('✅ Room found:', cleanCode);
        
        // Add user to room
        rooms[cleanCode].users.push(nickname);
        
        console.log('✅ User added:', nickname);
        console.log('Users in room:', rooms[cleanCode].users);
        
        res.json({
            success: true,
            roomCode: cleanCode,
            roomName: rooms[cleanCode].name,
            userCount: rooms[cleanCode].users.length,
            message: 'Joined room successfully'
        });
        
    } catch (error) {
        console.error('❌ Join room error:', error);
        res.json({
            success: false,
            error: 'Failed to join room'
        });
    }
});

// 3. CHECK ROOM EXISTS
app.get('/api/room/:code/exists', (req, res) => {
    const roomCode = req.params.code.toUpperCase();
    const room = rooms[roomCode];
    
    res.json({
        exists: !!room,
        roomName: room?.name,
        userCount: room?.users.length || 0
    });
});

// 4. HEALTH CHECK
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: Date.now(),
        rooms: Object.keys(rooms).length,
        service: 'CyberChat'
    });
});

// 5. DEBUG: LIST ALL ROOMS
app.get('/api/debug/rooms', (req, res) => {
    res.json({
        success: true,
        count: Object.keys(rooms).length,
        rooms: Object.keys(rooms)
    });
});

// ==================== WEBSOCKET ====================

io.on('connection', (socket) => {
    console.log('🔗 User connected:', socket.id);
    
    socket.on('join-room', (data) => {
        const { roomCode, nickname } = data;
        socket.join(roomCode);
        console.log(`👤 ${nickname} joined room ${roomCode}`);
        
        // Notify others
        socket.to(roomCode).emit('user-joined', {
            nickname: nickname,
            timestamp: Date.now()
        });
    });
    
    socket.on('send-message', (data) => {
        const { roomCode, nickname, message } = data;
        
        if (rooms[roomCode]) {
            // Store message
            rooms[roomCode].messages.push({
                nickname: nickname,
                message: message,
                timestamp: Date.now()
            });
            
            // Broadcast to room
            io.to(roomCode).emit('new-message', {
                nickname: nickname,
                message: message,
                timestamp: Date.now()
            });
            
            console.log(`💬 ${nickname} sent message in ${roomCode}`);
        }
    });
    
    socket.on('disconnect', () => {
        console.log('🔌 User disconnected:', socket.id);
    });
});

// ==================== SERVE PAGES ====================

app.get('/', (req, res) => {
    res.sendFile('index.html', { root: '../public' });
});

app.get('/room', (req, res) => {
    res.sendFile('room.html', { root: '../public' });
});

app.get('/chat', (req, res) => {
    res.sendFile('chat.html', { root: '../public' });
});

// ==================== START SERVER ====================

const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log('\n' + '='.repeat(60));
    console.log(' CYBERCHAT SERVER STARTED');
    console.log('='.repeat(60));
    console.log(` Local:    http://localhost:${PORT}`);
    console.log(` Network:  http://YOUR_IP:${PORT}`);
    console.log('='.repeat(60));
    console.log(' Server is ready!');
    console.log('😁 Project by Denis Odhiambo');
    console.log('='.repeat(60) + '\n');
});