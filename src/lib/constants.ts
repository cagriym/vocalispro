export const USERS = [
  { id: '1', username: 'murat', password: '123', displayName: 'Murat Aksoy' },
  { id: '2', username: 'selin', password: '123', displayName: 'Selin Demir' },
  { id: '3', username: 'caner', password: '123', displayName: 'Caner Yıldız' },
  { id: '4', username: 'buse', password: '123', displayName: 'Buse Yılmaz' },
];

export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

export const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];
