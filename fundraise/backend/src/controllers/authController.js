import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { accessToken, refreshToken } from '../utils/tokens.js';
const sendTokens = (res, user) => {
  const refresh = refreshToken(user);
  res.cookie('refreshToken', refresh, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
  return res.json({ accessToken: accessToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};
export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    if (role === 'admin') return res.status(403).json({ message: 'Admin accounts cannot be self-registered' });
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: role === 'creator' ? 'creator' : 'supporter' });
    return sendTokens(res, user);
  } catch (e) { next(e); }
}
export async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    return sendTokens(res, user);
  } catch (e) { next(e); }
}
export async function refresh(req, res) {
  try {
    const decoded = jwt.verify(req.cookies.refreshToken || '', process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.tokenVersion !== decoded.tokenVersion) return res.status(401).json({ message: 'Refresh token revoked' });
    return sendTokens(res, user);
  } catch { return res.status(401).json({ message: 'Invalid refresh token' }); }
}
export async function logout(req, res) { if (req.user) { req.user.tokenVersion += 1; await req.user.save(); } res.clearCookie('refreshToken'); res.json({ message: 'Logged out' }); }
export async function me(req, res) { res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } }); }
