

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');


const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;


app.use(express.static(path.join(__dirname, 'public')));

const connectedUsers = {};


io.on('connection', (socket) => {
  console.log(`🔌 A user connected: ${socket.id}`);
  socket.on('user_join', (username) => {
    
    connectedUsers[socket.id] = username;

    console.log(`👤 ${username} joined the chat`);


    io.emit('notification', {
      type: 'join',
      message: `${username} has joined the chat 🎉`,
      timestamp: new Date().toLocaleTimeString(),
    });

   
    io.emit('user_count', Object.keys(connectedUsers).length);
  });

  socket.on('send_message', (data) => {
    const { username, message } = data;

    console.log(`💬 [${username}]: ${message}`);

   
    io.emit('receive_message', {
      username,
      message,
      timestamp: new Date().toLocaleTimeString(),
      socketId: socket.id,
    });
  });

  
  socket.on('disconnect', () => {
    const username = connectedUsers[socket.id];

    if (username) {
      console.log(`❌ ${username} left the chat`);

     
      delete connectedUsers[socket.id];

 
      io.emit('notification', {
        type: 'leave',
        message: `${username} has left the chat 👋`,
        timestamp: new Date().toLocaleTimeString(),
      });

    
      io.emit('user_count', Object.keys(connectedUsers).length);
    }
  });
});

server.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});
