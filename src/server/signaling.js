const { Server } = require('socket.io');
const http = require('http');

const PORT = process.env.PORT || 3001;
const server = http.createServer();

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const users = new Map(); // userId -> socketId
const busyUsers = new Set(); // userId

io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId;
  
  if (userId) {
    users.set(userId, socket.id);
    io.emit('users-update', Array.from(users.keys()));
    console.log(`Connected: ${userId} (${socket.id})`);
  }

  // Çağrı Başlatma
  socket.on('call-user', ({ to, offer, from }) => {
    const targetSocketId = users.get(to);
    
    if (!targetSocketId) {
      socket.emit('call-failed', { message: 'Kullanıcı çevrimdışı' });
      return;
    }

    if (busyUsers.has(to)) {
      socket.emit('user-busy', { to });
      return;
    }

    console.log(`Call: ${from} -> ${to}`);
    // "from" user objesi yerine sadece id gönderilmiş olabilir, IncomingCallModal için
    // detaylı bilgi göndermemiz gerekebilir, ama şimdilik "from" değişkenini aynen aktaralım.
    io.to(targetSocketId).emit('incoming-call', { from, offer });
  });

  // Çağrı Yanıtlama
  socket.on('answer-call', ({ to, answer }) => {
    const targetSocketId = users.get(to);
    if (targetSocketId) {
      io.to(targetSocketId).emit('call-accepted', { answer });
    }
  });

  // ICE Candidates
  socket.on('ice-candidate', ({ to, candidate }) => {
    const targetSocketId = users.get(to);
    if (targetSocketId) {
      io.to(targetSocketId).emit('ice-candidate', { candidate });
    }
  });

  // Durum Yönetimi
  socket.on('set-busy', ({ userId, busy }) => {
    if (busy) busyUsers.add(userId);
    else busyUsers.delete(userId);
  });

  socket.on('call-rejected', ({ to }) => {
    const targetSocketId = users.get(to);
    if (targetSocketId) {
      io.to(targetSocketId).emit('call-rejected');
    }
  });

  socket.on('end-call', ({ to }) => {
    const targetSocketId = users.get(to);
    if (targetSocketId) {
      io.to(targetSocketId).emit('call-ended');
    }
    busyUsers.delete(userId);
  });

  socket.on('disconnect', () => {
    if (userId) {
      users.delete(userId);
      busyUsers.delete(userId);
      io.emit('users-update', Array.from(users.keys()));
      console.log(`Disconnected: ${userId}`);
    }
  });
});

server.listen(PORT, () => console.log(`Signaling on port ${PORT}`));
