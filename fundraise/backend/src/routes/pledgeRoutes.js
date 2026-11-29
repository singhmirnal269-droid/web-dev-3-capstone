import { Router } from 'express';
import { createPledge, myPledges } from '../controllers/pledgeController.js';
import { protect, allowRoles } from '../middleware/auth.js';
const r = Router(); r.post('/:campaignId', protect, allowRoles('supporter'), createPledge); r.get('/mine', protect, allowRoles('supporter'), myPledges); export default r;
