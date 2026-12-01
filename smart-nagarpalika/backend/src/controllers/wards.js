import Ward from '../models/Ward.js';
import Route from '../models/Route.js';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/httpError.js';

const pick = ({ number, name, description }) => ({ number, name, description });

export const listWards = asyncHandler(async (_req, res) => {
  res.json(await Ward.find().sort({ number: 1 }));
});

export const createWard = asyncHandler(async (req, res) => {
  res.status(201).json(await Ward.create(pick(req.body)));
});

export const updateWard = asyncHandler(async (req, res) => {
  const ward = await Ward.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!ward) throw new HttpError(404, 'Ward not found');
  res.json(ward);
});

export const deleteWard = asyncHandler(async (req, res) => {
  if (await Route.exists({ ward: req.params.id })) {
    throw new HttpError(409, 'This ward still has routes. Delete or move them first.');
  }
  if (await Complaint.exists({ ward: req.params.id })) {
    throw new HttpError(409, 'This ward has complaints on record and cannot be deleted.');
  }
  const ward = await Ward.findByIdAndDelete(req.params.id);
  if (!ward) throw new HttpError(404, 'Ward not found');
  await User.updateMany({ ward: ward._id }, { $unset: { ward: 1 } });
  res.json({ message: 'Ward deleted' });
});
