import express from 'express'; import cors from 'cors'; import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js'; import campaignRoutes from './routes/campaignRoutes.js'; import pledgeRoutes from './routes/pledgeRoutes.js'; import { notFound, errorHandler } from './middleware/errors.js';
const app = express(); app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true })); app.use(express.json({ limit: '1mb' })); app.use(cookieParser());
app.get('/api/health', (req,res) => res.json({ status: 'ok', project: 'FundRaise' })); app.use('/api/auth', authRoutes); app.use('/api/campaigns', campaignRoutes); app.use('/api/pledges', pledgeRoutes); app.use(notFound); app.use(errorHandler); export default app;
