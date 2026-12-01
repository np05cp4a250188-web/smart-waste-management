import User from '../models/User.js';
import Ward from '../models/Ward.js';
import Route from '../models/Route.js';
import Complaint, { STATUSES } from '../models/Complaint.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import { dateKey, dayName, addDays } from '../utils/date.js';

const countBy = async (Model, field, values, match = {}) => {
  const rows = await Model.aggregate([{ $match: match }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  return Object.fromEntries(values.map((v) => [v, rows.find((r) => r._id === v)?.count || 0]));
};

// Public counts for the landing page. Totals only: nothing here identifies a person.
export const publicSummary = asyncHandler(async (_req, res) => {
  const [wards, routes, citizens] = await Promise.all([
    Ward.countDocuments(),
    Route.countDocuments(),
    User.countDocuments({ role: 'citizen', isActive: true }),
  ]);
  res.set('Cache-Control', 'public, max-age=60').json({ wards, routes, citizens });
});

// Block completion for one day: how many streets were ticked done out of all generated blocks.
const taskProgress = async (match = {}) => {
  const date = dateKey();
  const [row] = await Task.aggregate([
    { $match: { ...match, date } },
    {
      $group: {
        _id: null,
        routes: { $sum: 1 },
        blocks: { $sum: { $size: '$blocks' } },
        completed: { $sum: { $size: { $filter: { input: '$blocks', cond: '$$this.completed' } } } },
      },
    },
  ]);
  const { routes = 0, blocks = 0, completed = 0 } = row || {};
  return { date, routes, blocks, completed, percent: blocks ? Math.round((completed / blocks) * 100) : 0 };
};

export const overview = asyncHandler(async (req, res) => {
  const { role, _id } = req.user;

  if (role === 'admin') {
    const [users, complaints, wards, routes, tasks, perWard] = await Promise.all([
      countBy(User, 'role', ['admin', 'driver', 'citizen']),
      countBy(Complaint, 'status', STATUSES),
      Ward.countDocuments(),
      Route.countDocuments(),
      taskProgress(),
      Complaint.aggregate([
        { $group: { _id: '$ward', total: { $sum: 1 }, open: { $sum: { $cond: [{ $ne: ['$status', 'Resolved'] }, 1, 0] } } } },
        { $lookup: { from: 'wards', localField: '_id', foreignField: '_id', as: 'ward' } },
        { $unwind: '$ward' },
        { $project: { _id: 0, number: '$ward.number', name: '$ward.name', total: 1, open: 1 } },
        { $sort: { number: 1 } },
      ]),
    ]);
    return res.json({ role, users, complaints, wards, routes, tasks, perWard });
  }

  if (role === 'driver') {
    const [routes, tasks] = await Promise.all([
      Route.find({ driver: _id }).select('name collectionDays'),
      taskProgress({ driver: _id }),
    ]);
    return res.json({ role, routes: routes.length, nextRoutes: routes, tasks });
  }

  // In-app reminder: routes collected in the citizen's ward today or tomorrow.
  const today = dateKey();
  const days = { [dayName(today)]: 'Today', [dayName(addDays(today, 1))]: 'Tomorrow' };
  const [complaints, routes] = await Promise.all([
    countBy(Complaint, 'status', STATUSES, { citizen: _id }),
    req.user.ward
      ? Route.find({ ward: req.user.ward, collectionDays: { $in: Object.keys(days) } }).select('name collectionDays wasteType startTime streets')
      : [],
  ]);
  const upcoming = routes
    .flatMap((r) =>
      Object.entries(days)
        .filter(([day]) => r.collectionDays.includes(day))
        .map(([day, when]) => ({ _id: r._id, name: r.name, when, day, wasteType: r.wasteType, startTime: r.startTime, streets: r.streets }))
    )
    .sort((a, b) => (a.when === b.when ? 0 : a.when === 'Today' ? -1 : 1));
  res.json({ role, complaints, hasWard: Boolean(req.user.ward), upcoming });
});
