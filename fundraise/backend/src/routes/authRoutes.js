import { Router } from 'express';
import { register, login, refresh, logout, me } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
const r = Router(); r.post('/register', register); r.post('/login', login); r.post('/refresh', refresh); r.post('/logout', protect, logout); r.get('/me', protect, me); export default r;
