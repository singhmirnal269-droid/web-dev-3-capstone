import Campaign from '../models/Campaign.js';
import Pledge from '../models/Pledge.js';
export async function listCampaigns(req, res, next) {
  try {
    const filter = { status: 'approved' };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: 'i' };
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(30, Math.max(1, Number(req.query.limit) || 9));
    const [campaigns, total] = await Promise.all([Campaign.find(filter).populate('creator', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Campaign.countDocuments(filter)]);
    const ids = campaigns.map(c => c._id);
    const totals = await Pledge.aggregate([{ $match: { campaign: { $in: ids } } }, { $group: { _id: '$campaign', raised: { $sum: '$amount' }, supporters: { $addToSet: '$supporter' } } }]);
    const map = new Map(totals.map(t => [String(t._id), { raised: t.raised, supporters: t.supporters.length }]));
    res.json({ campaigns: campaigns.map(c => ({ ...c.toObject(), ...(map.get(String(c._id)) || { raised: 0, supporters: 0 }) })), page, pages: Math.ceil(total / limit), total });
  } catch (e) { next(e); }
}
export async function myCampaigns(req, res, next) { try { res.json({ campaigns: await Campaign.find({ creator: req.user._id }).sort({ createdAt: -1 }) }); } catch(e) { next(e); } }
export async function createCampaign(req, res, next) {
  try { const { title, description, category, goal, deadline, imageUrl } = req.body;
    if (new Date(deadline) <= new Date()) return res.status(400).json({ message: 'Deadline must be in the future' });
    const campaign = await Campaign.create({ creator: req.user._id, title, description, category, goal, deadline, imageUrl });
    res.status(201).json({ campaign, message: 'Campaign submitted for admin approval' });
  } catch(e) { next(e); }
}
export async function updateCampaign(req, res, next) {
  try { const campaign = await Campaign.findOne({ _id: req.params.id, creator: req.user._id });
    if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
    if (campaign.status !== 'pending' && campaign.status !== 'rejected') return res.status(400).json({ message: 'Only pending or rejected campaigns can be edited' });
    Object.assign(campaign, req.body, { status: 'pending' }); await campaign.save(); res.json({ campaign });
  } catch(e) { next(e); }
}
export async function deleteCampaign(req, res, next) { try { const c = await Campaign.findOne({ _id: req.params.id, creator: req.user._id }); if (!c) return res.status(404).json({ message: 'Campaign not found' }); if (await Pledge.exists({ campaign: c._id })) return res.status(400).json({ message: 'Campaign with pledges cannot be deleted' }); await c.deleteOne(); res.json({ message: 'Campaign deleted' }); } catch(e) { next(e); } }
export async function adminCampaigns(req, res, next) { try { res.json({ campaigns: await Campaign.find({ status: 'pending' }).populate('creator', 'name email').sort({ createdAt: 1 }) }); } catch(e) { next(e); } }
export async function reviewCampaign(req, res, next) { try { const { decision, reason } = req.body; if (!['approved', 'rejected'].includes(decision)) return res.status(400).json({ message: 'Decision must be approved or rejected' }); const c = await Campaign.findByIdAndUpdate(req.params.id, { status: decision, rejectionReason: decision === 'rejected' ? (reason || 'Please revise your campaign') : '' }, { new: true, runValidators: true }); if (!c) return res.status(404).json({ message: 'Campaign not found' }); res.json({ campaign: c }); } catch(e) { next(e); } }
export async function fundingStats(req, res, next) { try { const stats = await Pledge.aggregate([{ $lookup: { from: 'campaigns', localField: 'campaign', foreignField: '_id', as: 'campaign' } }, { $unwind: '$campaign' }, { $group: { _id: '$campaign.category', totalRaised: { $sum: '$amount' }, pledgeCount: { $sum: 1 }, supporters: { $addToSet: '$supporter' } } }, { $project: { category: '$_id', totalRaised: 1, pledgeCount: 1, supporterCount: { $size: '$supporters' }, _id: 0 } }, { $sort: { totalRaised: -1 } }]); const overall = await Pledge.aggregate([{ $group: { _id: null, totalRaised: { $sum: '$amount' }, supporters: { $addToSet: '$supporter' }, pledgeCount: { $sum: 1 } } }, { $project: { _id: 0, totalRaised: 1, pledgeCount: 1, supporterCount: { $size: '$supporters' } } }]); res.json({ overall: overall[0] || { totalRaised: 0, pledgeCount: 0, supporterCount: 0 }, categories: stats }); } catch(e) { next(e); } }
export async function getCampaign(req, res, next) { try { const c = await Campaign.findOne({ _id: req.params.id, status: 'approved' }).populate('creator', 'name'); if (!c) return res.status(404).json({ message: 'Campaign not found' }); const [s] = await Pledge.aggregate([{ $match: { campaign: c._id } }, { $group: { _id: null, raised: { $sum: '$amount' }, supporters: { $addToSet: '$supporter' } } }]); res.json({ campaign: { ...c.toObject(), raised: s?.raised || 0, supporters: s?.supporters.length || 0 } }); } catch(e) { next(e); } }
