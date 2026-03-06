const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the current directory
app.use(express.static(__dirname));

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
    });

    // Handle text updates
    socket.on('text_update', (data) => {
        // data should be: { roomId: '...', text: '...' }
        // Broadcast the text to everyone in that room EXCEPT the sender
        socket.to(data.roomId).emit('text_received', data.text);
    });

    socket.on('disconnect', () => {
        console.log('user disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server listening on *: ${PORT}`);
});
