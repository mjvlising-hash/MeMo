import { io } from 'socket.io-client';

let socket = null;

export const initializeSocket = (userId) => {
  if (socket?.connected) {
    return socket;
  }

  socket = io('http://localhost:4000', {
    auth: {
      userId: userId
    },
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id);
  });

  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    console.warn('Socket not initialized. Call initializeSocket first.');
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChat = (chatId) => {
  const s = getSocket();
  if (s) {
    s.emit('chat:join', { chatId });
  }
};

export const leaveChat = (chatId) => {
  const s = getSocket();
  if (s) {
    s.emit('chat:leave', { chatId });
  }
};

export const sendMessage = (chatId, message, clientMessageId) => {
  const s = getSocket();
  if (s) {
    s.emit('message:send', {
      chatId,
      type: 'text',
      body: message,
      clientMessageId
    }, (response) => {
      if (!response.ok) {
        console.error('Message send failed:', response.error);
      }
    });
  }
};

export const startTyping = (chatId) => {
  const s = getSocket();
  if (s) {
    s.emit('typing:start', { chatId });
  }
};

export const stopTyping = (chatId) => {
  const s = getSocket();
  if (s) {
    s.emit('typing:stop', { chatId });
  }
};