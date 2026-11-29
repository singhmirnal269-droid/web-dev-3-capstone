import crypto from 'crypto';
import Campaign from '../models/Campaign.js';
import Pledge from '../models/Pledge.js';
export async function createPledge(req, res, next) {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) return res.status(400).json({ message: 'Enter a valid pledge amount (₹1 to ₹1,00,00,000)' });
    const campaign = await Campaign.findById(req.params.campaignId);
    if (!campaign || campaign.status !== 'approved') return res.status(404).json({ message: 'Approved campaign not found' });
    if (campaign.creator.equals(req.user._id)) return res.status(403).json({ message: 'Creators cannot pledge to their own campaign' });
    if (new Date(campaign.deadline) < new Date()) return res.status(400).json({ message: 'Campaign deadline has passed' });
    const pledge = await Pledge.create({ campaign: campaign._id, supporter: req.user._id, amount, reference: `MOCK-${crypto.randomUUID()}` });
    const [summary] = await Pledge.aggregate([{ $match: { campaign: campaign._id } }, { $group: { _id: null, raised: { $sum: '$amount' }, supporters: { $addToSet: '$supporter' } } }]);
    const progress = { raised: summary?.raised || 0, supporters: summary?.supporters.length || 0, goal: campaign.goal, percentage: Math.min(100, ((summary?.raised || 0) / campaign.goal) * 100) };
    req.app.get('io')?.to(`campaign:${campaign._id}`).emit('campaign:progress', { campaignId: String(campaign._id), ...progress });
    res.status(201).json({ message: 'Mock pledge successful. No real payment was taken.', pledge, progress });
  } catch(e) { next(e); }
}
export async function myPledges(req, res, next) { try { res.json({ pledges: await Pledge.find({ supporter: req.user._id }).populate('campaign', 'title imageUrl status').sort({ createdAt: -1 }) }); } catch(e) { next(e); } }
