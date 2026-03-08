const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    maxHttpBufferSize: 1e8 // 100 MB, enables large base64 image strings
});

// Serve static files from the current directory
app.use(express.static(__dirname, { extensions: ['html'] }));

// Route for the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Basic room and connection logic
io.on('connection', (socket) => {
    console.log('a user connected:', socket.id);

    // Join a specific room
    socket.on('join_room', (roomId) => {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room: ${roomId}`);

        const roomSize = io.sockets.adapter.rooms.get(roomId)?.size || 0;
        io.to(roomId).emit('room_status', { count: roomSize });
    });

    // Handle text updates
    socket.on('text_update', (data) => {
        console.log(`[TEXT] Event received from ${socket.id} for Room ${data.roomId} with length: ${data.text.length}`);
        // data should be: { roomId: '...', text: '...' }
        // Broadcast the text to everyone in that room EXCEPT the sender
        socket.to(data.roomId).emit('text_received', data.text);
    });

    // Handle image updates
    socket.on('image_update', (data) => {
        console.log(`[IMAGE/FILE] Event received from ${socket.id} for Room ${data.roomId}`);
        // data is now an object: { roomId: '...', imageBuffer: '...', id: '...' }
        socket.to(data.roomId).emit('image_received', data);
    });

    // Handle delete item sync
    socket.on('delete_item', (data) => {
        socket.to(data.roomId).emit('delete_item', data);
    });

    // Handle clear room sync
    socket.on('clear_room', (data) => {
        socket.to(data.roomId).emit('clear_room');
    });

    // Handle typing indicators
    socket.on('user_typing', (data) => {
        socket.to(data.roomId).emit('peer_typing');
    });

    socket.on('user_stopped_typing', (data) => {
        socket.to(data.roomId).emit('peer_stopped_typing');
    });

    socket.on('disconnecting', () => {
        for (const room of socket.rooms) {
            if (room !== socket.id) {
                const roomSize = (io.sockets.adapter.rooms.get(room)?.size || 1) - 1;
                socket.to(room).emit('room_status', { count: roomSize });
            }
        }
    });

    socket.on('disconnect', () => {
        console.log('user disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server listening on *: ${PORT}`);
});
