import Complaint, { STATUSES } from '../models/Complaint.js';
import Ward from '../models/Ward.js';
import { saveImage, removeImage } from '../middleware/upload.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/httpError.js';
import { notifyComplaintStatus } from '../services/notifications.js';

const populate = (q) => q.populate('citizen', 'name email phone').populate('ward', 'number name');

export const listComplaints = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'citizen') filter.citizen = req.user._id;
  if (req.query.status) filter.status = String(req.query.status);
  if (req.query.ward && req.user.role === 'admin') filter.ward = String(req.query.ward);
  // Date filter on when the complaint was filed (ISO timestamps)
  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = new Date(String(req.query.from));
    if (req.query.to) filter.createdAt.$lte = new Date(String(req.query.to));
  }
  res.json(await populate(Complaint.find(filter).sort({ createdAt: -1 })));
});

export const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, tole } = req.body;
  const ward = req.body.ward || req.user.ward;
  if (!ward) throw new HttpError(422, 'Please select a ward');
  if (!(await Ward.exists({ _id: ward }))) throw new HttpError(422, 'Selected ward does not exist');
  const image = req.file ? await saveImage(req.file) : null;
  let complaint;
  try {
    complaint = await Complaint.create({
      citizen: req.user._id,
      ward,
      tole: tole || req.user.tole,
      title,
      description,
      image: image?.url,
      imagePublicId: image?.publicId,
    });
  } catch (err) {
    removeImage(image?.publicId); // don't leave an orphan image behind if the complaint was rejected
    throw err;
  }
  res.status(201).json(await populate(Complaint.findById(complaint._id)));
});

export const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).select('+imagePublicId');
  if (!complaint) throw new HttpError(404, 'Complaint not found');
  const previousStatus = complaint.status;

  if (req.user.role === 'admin') {
    if (req.body.status !== undefined) {
      if (!STATUSES.includes(req.body.status)) throw new HttpError(422, 'Invalid status');
      complaint.status = req.body.status;
    }
    if (req.body.adminNote !== undefined) complaint.adminNote = req.body.adminNote;
  } else {
    if (String(complaint.citizen) !== String(req.user._id)) throw new HttpError(403, 'Not your complaint');
    if (complaint.status !== 'Pending') throw new HttpError(409, 'Only pending complaints can be edited');
    ['title', 'description', 'tole'].forEach((f) => {
      if (req.body[f] !== undefined) complaint[f] = req.body[f];
    });
  }

  // Upload the replacement first; the old image is only deleted once the complaint is saved.
  const replaced = req.user.role !== 'admin' && req.file ? { old: complaint.imagePublicId, ...(await saveImage(req.file)) } : null;
  if (replaced) {
    complaint.image = replaced.url;
    complaint.imagePublicId = replaced.publicId;
  }
  try {
    await complaint.save();
  } catch (err) {
    removeImage(replaced?.publicId);
    throw err;
  }
  removeImage(replaced?.old);
  const updated = await populate(Complaint.findById(complaint._id));
  res.json(updated);
  // Not awaited: the email goes out after the response and can never fail the request.
  if (updated.status !== previousStatus) notifyComplaintStatus(updated);
});

export const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).select('+imagePublicId');
  if (!complaint) throw new HttpError(404, 'Complaint not found');
  if (req.user.role !== 'admin') {
    if (String(complaint.citizen) !== String(req.user._id)) throw new HttpError(403, 'Not your complaint');
    if (complaint.status !== 'Pending') throw new HttpError(409, 'Only pending complaints can be cancelled');
  }
  await complaint.deleteOne();
  removeImage(complaint.imagePublicId);
  res.json({ message: 'Complaint deleted' });
});
