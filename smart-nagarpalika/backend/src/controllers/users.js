import User from '../models/User.js';
import Route from '../models/Route.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/httpError.js';

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FIELDS = ['name', 'email', 'role', 'phone', 'ward', 'tole', 'isActive'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

export const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = String(req.query.role);
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter).populate('ward', 'number name').sort({ createdAt: -1 });
  res.json(users);
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await User.create({ ...pick(req.body), ward: req.body.ward || undefined, password: req.body.password });
  res.status(201).json(user);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+password');
  if (!user) throw new HttpError(404, 'User not found');
  if (String(user._id) === String(req.user._id) && (req.body.role !== undefined && req.body.role !== user.role)) {
    throw new HttpError(400, 'You cannot change your own role');
  }
  if (String(user._id) === String(req.user._id) && req.body.isActive === false) {
    throw new HttpError(400, 'You cannot disable your own account');
  }
  Object.assign(user, pick(req.body));
  if (req.body.ward === '') user.ward = undefined;
  if (req.body.password) user.password = req.body.password;
  await user.save();
  res.json(user);
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) throw new HttpError(400, 'You cannot delete your own account');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  // A deleted driver must not stay assigned to routes
  await Route.updateMany({ driver: user._id }, { $unset: { driver: 1 } });
  res.json({ message: 'User deleted' });
});
