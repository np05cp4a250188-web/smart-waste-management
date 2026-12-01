import Task from '../models/Task.js';
import Route from '../models/Route.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/httpError.js';
import { DATE_RE, dateKey, dayName } from '../utils/date.js';

const populate = (q) =>
  q
    .populate({ path: 'route', select: 'name ward wasteType startTime vehicle', populate: { path: 'ward', select: 'number name' } })
    .populate('driver', 'name phone');

const readDate = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  if (!DATE_RE.test(String(value))) throw new HttpError(422, 'Date must be YYYY-MM-DD');
  return String(value);
};

// Admin sees every task (optionally ?date= and ?route=). Drivers only ever see their own, today by default.
export const listTasks = asyncHandler(async (req, res) => {
  const isDriver = req.user.role === 'driver';
  const filter = {};
  if (isDriver) filter.driver = req.user._id;
  const date = readDate(req.query.date, isDriver ? dateKey() : undefined);
  if (date) filter.date = date;
  if (req.query.route && !isDriver) filter.route = String(req.query.route);
  res.json(await populate(Task.find(filter).sort({ date: -1, createdAt: 1 }).limit(200)));
});

// Creates one task per route from its streets. With no `route` in the body, every route
// scheduled for that weekday is used. Routes that already have a task for the date are skipped.
export const generateTasks = asyncHandler(async (req, res) => {
  const date = readDate(req.body.date, dateKey());
  let routes;
  if (req.body.route) {
    const route = await Route.findById(String(req.body.route));
    if (!route) throw new HttpError(404, 'Route not found');
    routes = [route];
  } else {
    routes = await Route.find({ collectionDays: dayName(date) });
  }

  const existing = new Set(
    (await Task.find({ date, route: { $in: routes.map((r) => r._id) } }).select('route')).map((t) => String(t.route))
  );

  const created = [];
  const skipped = [];
  for (const route of routes) {
    let reason;
    if (existing.has(String(route._id))) reason = 'Task already exists for this date';
    else if (!route.driver) reason = 'No driver assigned';
    else if (!route.streets.length) reason = 'Route has no streets';
    if (reason) {
      skipped.push({ route: route.name, reason });
      continue;
    }
    created.push(
      await Task.create({ route: route._id, driver: route.driver, date, blocks: route.streets.map((name) => ({ name })) })
    );
  }

  res.status(201).json({ date, created: created.length, skipped });
});

// Driver ticks a block (street) done or not done on their own task.
export const updateBlock = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  if (String(task.driver) !== String(req.user._id)) throw new HttpError(403, 'Not your task');
  const block = task.blocks.id(req.params.blockId);
  if (!block) throw new HttpError(404, 'Block not found');

  block.completed = req.body.completed;
  block.completedAt = req.body.completed ? new Date() : undefined;
  await task.save();
  res.json(await populate(Task.findById(task._id)));
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  res.json({ message: 'Task deleted' });
});
