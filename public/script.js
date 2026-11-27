/*******************************
 * CYBERCHAT - SIMPLE WORKING VERSION
 *******************************/

const API_BASE = window.location.origin;

// ==================== NAVIGATION ====================
function enterTerminal() {
    window.location.href = '/room';
}

function goBack() {
    window.location.href = '/';
}

// ==================== ROOM FUNCTIONS ====================
async function createRoom() {
    const nickname = document.getElementById('nickname').value.trim();
    const btn = document.getElementById('createBtn');
    
    if (!nickname || nickname.length < 2) {
        alert('Nickname must be at least 2 characters');
        return;
    }
    
    btn.disabled = true;
    btn.innerHTML = 'Creating...';
    
    try {
        console.log('Sending create room request...');
        const response = await fetch(API_BASE + '/api/create-room', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nickname: nickname })
        });
        
        console.log('Response received:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.success) {
            alert('✅ Room created! Code: ' + data.roomCode);
            
            // Store data
            localStorage.setItem('nickname', nickname);
            localStorage.setItem('roomCode', data.roomCode);
            
            // Redirect to chat
            window.location.href = '/chat?room=' + data.roomCode;
        } else {
            alert('❌ Error: ' + (data.error || 'Failed to create room'));
            btn.disabled = false;
            btn.innerHTML = 'Create Room';
        }
        
    } catch (error) {
        console.error('Create room error:', error);
        alert('❌ Network error. Is server running?');
        btn.disabled = false;
        btn.innerHTML = 'Create Room';
    }
}

async function joinRoom() {
    const nickname = document.getElementById('nickname').value.trim();
    const roomCode = document.getElementById('roomCode').value.trim();
    const btn = document.getElementById('joinBtn');
    
    if (!nickname || !roomCode) {
        alert('Please enter both nickname and room code');
        return;
    }
    
    btn.disabled = true;
    btn.innerHTML = 'Joining...';
    
    try {
        console.log('Sending join room request...');
        const response = await fetch(API_BASE + '/api/join-room', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                roomCode: roomCode,
                nickname: nickname 
            })
        });
        
        console.log('Response received:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.success) {
            alert('✅ Joined room: ' + data.roomCode);
            
            // Store data
            localStorage.setItem('nickname', nickname);
            localStorage.setItem('roomCode', data.roomCode);
            
            // Redirect to chat
            window.location.href = '/chat?room=' + data.roomCode;
        } else {
            alert('❌ Error: ' + (data.error || 'Failed to join room'));
            btn.disabled = false;
            btn.innerHTML = 'Join Room';
        }
        
    } catch (error) {
        console.error('Join room error:', error);
        alert('❌ Network error. Check if room code is correct and server is running.');
        btn.disabled = false;
        btn.innerHTML = 'Join Room';
    }
}

// ==================== CHAT FUNCTIONS ====================
function initializeChat() {
    const nickname = localStorage.getItem('nickname');
    const roomCode = localStorage.getItem('roomCode');
    
    if (!nickname || !roomCode) {
        window.location.href = '/room';
        return;
    }
    
    // Update UI
    document.getElementById('roomLabel').textContent = 'Room: ' + roomCode;
    document.getElementById('roomCodeDisplay').textContent = roomCode;
    
    // Setup WebSocket
    const socket = io();
    
    // Join room
    socket.emit('join-room', {
        roomCode: roomCode,
        nickname: nickname
    });
    
    // Listen for messages
    socket.on('new-message', (data) => {
        displayMessage(data.nickname, data.message, data.nickname === nickname);
    });
    
    socket.on('user-joined', (data) => {
        displaySystemMessage(data.nickname + ' joined the room');
    });
    
    // Setup send button
    document.getElementById('sendBtn').onclick = sendMessage;
    document.getElementById('messageInput').onkeypress = function(e) {
        if (e.key === 'Enter') sendMessage();
    };
    
    // Add welcome message
    displaySystemMessage('Welcome ' + nickname + '!');
    displaySystemMessage('Room code: ' + roomCode);
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    const nickname = localStorage.getItem('nickname');
    const roomCode = localStorage.getItem('roomCode');
    
    // Display immediately
    displayMessage(nickname, message, true);
    
    // Send via WebSocket
    const socket = io();
    socket.emit('send-message', {
        roomCode: roomCode,
        nickname: nickname,
        message: message
    });
    
    input.value = '';
    input.focus();
}

function displayMessage(sender, text, isOwn) {
    const chatBox = document.getElementById('chatBox');
    if (!chatBox) return;
    
    const div = document.createElement('div');
    div.className = isOwn ? 'message sent' : 'message received';
    div.innerHTML = `
        <strong>${sender}:</strong> ${text}
        <div style="font-size:11px; color:#666; text-align:right;">
            ${new Date().toLocaleTimeString()}
        </div>
    `;
    
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function displaySystemMessage(text) {
    const chatBox = document.getElementById('chatBox');
    if (!chatBox) return;
    
    const div = document.createElement('div');
    div.className = 'system-message';
    div.innerHTML = `<i>${text}</i>`;
    
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function leaveRoom() {
    if (confirm('Leave this chat room?')) {
        localStorage.removeItem('nickname');
        localStorage.removeItem('roomCode');
        window.location.href = '/';
    }
}

// ==================== INITIALIZE ====================
document.addEventListener('DOMContentLoaded', function() {
    // If on chat page, initialize chat
    if (window.location.pathname.includes('chat')) {
        initializeChat();
    }
});