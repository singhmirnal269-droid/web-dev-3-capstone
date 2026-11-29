import 'dotenv/config'; import http from 'http'; import { Server } from 'socket.io'; import app from './app.js'; import connectDB from './config/db.js'; import jwt from 'jsonwebtoken';
const server = http.createServer(app); const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true } });
io.use((socket, next) => { try { const token = socket.handshake.auth?.token; if (!token) return next(new Error('Authentication required')); socket.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET); next(); } catch { next(new Error('Invalid socket token')); } });
io.on('connection', socket => { socket.on('campaign:join', id => { if (typeof id === 'string') socket.join(`campaign:${id}`); }); socket.on('campaign:leave', id => { if (typeof id === 'string') socket.leave(`campaign:${id}`); }); });
app.set('io', io);
const port = process.env.PORT || 5000; connectDB().then(() => server.listen(port, () => console.log(`FundRaise API running on ${port}`))).catch(err => { console.error(err); process.exit(1); });
