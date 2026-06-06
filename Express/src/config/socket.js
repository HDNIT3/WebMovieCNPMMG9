const { Server } = require('socket.io');
const JwtService = require('../services/JwtService');

let io = null;
const userSockets = new Map(); // Map: userId (string) -> Set(socket.id)

// Helper function to parse cookies from handshake headers
const parseCookies = (cookieHeader) => {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    list[parts.shift().trim()] = decodeURI(parts.join('='));
  });
  return list;
};

const initSocket = (server, corsOptions) => {
  io = new Server(server, {
    cors: corsOptions
  });

  io.on('connection', (socket) => {
    // 1. Parse cookie để lấy accessToken
    const cookies = parseCookies(socket.handshake.headers.cookie);
    
    // 2. Thử lấy token từ auth, query hoặc cookie
    const token = socket.handshake.auth?.token || socket.handshake.query?.token || cookies.accessToken;
    let userId = null;

    if (token) {
      // 3. Giải mã bằng đúng phương thức và secret key của dự án
      const decoded = JwtService.verifyToken(token);
      if (decoded && decoded.id) {
        userId = decoded.id;
        socket.userId = userId;

        // Lưu socket ID của User
        if (!userSockets.has(userId)) {
          userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket.id);
        console.log(`[Socket] User authenticated successfully: ${userId} (${socket.id})`);
      } else {
        console.log('[Socket] Token is invalid or expired');
      }
    } else {
      console.log(`[Socket] Guest connected without token: ${socket.id}`);
    }

    socket.on('disconnect', () => {
      if (userId && userSockets.has(userId)) {
        const sockets = userSockets.get(userId);
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
        }
      }
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });

  return io;
};

// Gửi thông báo tới 1 user cụ thể
const sendToUser = (userId, event, data) => {
  if (io && userId) {
    const userIdStr = userId.toString();
    if (userSockets.has(userIdStr)) {
      const sockets = userSockets.get(userIdStr);
      sockets.forEach((socketId) => {
        io.to(socketId).emit(event, data);
      });
    }
  }
};

// Gửi thông báo tới tất cả người dùng
const sendToAll = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

module.exports = {
  initSocket,
  sendToUser,
  sendToAll,
  getIo: () => io
};
