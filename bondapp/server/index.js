const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow frontend to connect
    methods: ["GET", "POST"]
  }
});

// In-memory data store for prototyping
const users = new Map(); // socket.id -> { username, id, online }
const allUsers = {}; // username -> { id, username, socketId }

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User login/register (simplified for prototyping)
  socket.on('register', (username) => {
    const userObj = { id: socket.id, username, socketId: socket.id, online: true };
    users.set(socket.id, userObj);
    allUsers[username] = userObj;
    
    // Broadcast updated user list or online status if needed
    io.emit('users_updated', Object.values(allUsers));
    console.log(`${username} registered/logged in.`);
  });

  // Handle direct messages
  socket.on('send_message', (data) => {
    // data: { toUsername, text, time }
    const recipient = allUsers[data.toUsername];
    const sender = users.get(socket.id);
    
    if (recipient && sender) {
      const msg = {
        id: Date.now(),
        from: sender.username,
        to: recipient.username,
        text: data.text,
        time: data.time
      };
      // Send to recipient
      io.to(recipient.socketId).emit('receive_message', msg);
      // Send back to sender to confirm
      socket.emit('receive_message', msg);
    }
  });

  // Friend Request system
  socket.on('send_friend_request', (toUsername) => {
    const recipient = allUsers[toUsername];
    const sender = users.get(socket.id);
    if (recipient && sender) {
      io.to(recipient.socketId).emit('friend_request_received', {
        from: sender.username,
        time: new Date().toLocaleTimeString()
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    const user = users.get(socket.id);
    if (user) {
      user.online = false;
      if (allUsers[user.username]) {
        allUsers[user.username].online = false;
        allUsers[user.username].socketId = null;
      }
      users.delete(socket.id);
      io.emit('users_updated', Object.values(allUsers));
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Realtime Chat Backend running on port ${PORT}`);
});
