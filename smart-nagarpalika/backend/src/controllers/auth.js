import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Ward from '../models/Ward.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/httpError.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Public registration always creates a citizen. Admins create drivers/admins from the dashboard.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, ward, tole } = req.body;
  const exists = await User.findOne({ email: String(email).toLowerCase() });
  if (exists) throw new HttpError(409, 'An account with this email already exists');
  await assertWard(ward);

  const user = await User.create({ name, email, password, phone, ward: ward || undefined, tole, role: 'citizen' });
  res.status(201).json({ token: signToken(user._id), user });
});

const assertWard = async (ward) => {
  if (ward && !(await Ward.exists({ _id: ward }))) throw new HttpError(422, 'Selected ward does not exist');
};

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new HttpError(401, 'Invalid email or password');
  if (!user.isActive) throw new HttpError(403, 'This account has been disabled');
  res.json({ token: signToken(user._id), user });
});

export const me = asyncHandler(async (req, res) => {
  await req.user.populate('ward', 'number name');
  res.json({ user: req.user });
});

// Profile: name and phone for everyone, ward and tole for citizens. Changing the password needs the current one.
export const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, ward, tole, password, currentPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone || undefined;
  if (user.role === 'citizen') {
    if (tole !== undefined) user.tole = tole || undefined;
    if (ward !== undefined) {
      await assertWard(ward);
      user.ward = ward || undefined;
    }
  }
  if (password) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      throw new HttpError(400, 'Current password is incorrect');
    }
    user.password = password;
  }

  await user.save();
  await user.populate('ward', 'number name');
  res.json({ user });
});
