import Route from '../models/Route.js';
import Task from '../models/Task.js';
import Ward from '../models/Ward.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/httpError.js';

const pick = (b) => ({
  name: b.name,
  ward: b.ward,
  streets: Array.isArray(b.streets) ? b.streets.map(String).filter(Boolean) : [],
  collectionDays: Array.isArray(b.collectionDays) ? b.collectionDays : [],
  wasteType: b.wasteType,
  startTime: b.startTime,
  vehicle: b.vehicle,
  driver: b.driver || undefined,
});

// The ward must exist and the assigned user must really be an active driver.
const assertRefs = async ({ ward, driver }) => {
  if (!(await Ward.exists({ _id: ward }))) throw new HttpError(422, 'Selected ward does not exist');
  if (driver && !(await User.exists({ _id: driver, role: 'driver', isActive: true }))) {
    throw new HttpError(422, 'Selected driver is not an active driver account');
  }
};

// Everyone signed in can read. Drivers can pass ?mine=true to see only their routes.
export const listRoutes = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.ward) filter.ward = String(req.query.ward);
  if (req.query.mine === 'true' || req.user.role === 'driver') filter.driver = req.user._id;
  const routes = await Route.find(filter)
    .populate('ward', 'number name')
    .populate('driver', 'name phone')
    .sort({ createdAt: -1 });
  res.json(routes);
});

export const createRoute = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  await assertRefs(data);
  res.status(201).json(await Route.create(data));
});

export const updateRoute = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const route = await Route.findById(req.params.id);
  if (!route) throw new HttpError(404, 'Route not found');
  await assertRefs(data);
  Object.assign(route, data);
  if (!req.body.driver) route.driver = undefined;
  await route.save();
  res.json(route);
});

export const deleteRoute = asyncHandler(async (req, res) => {
  const route = await Route.findByIdAndDelete(req.params.id);
  if (!route) throw new HttpError(404, 'Route not found');
  await Task.deleteMany({ route: route._id });
  res.json({ message: 'Route deleted' });
});
