import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { uploadImage } from '../middleware/upload.js';
import { loginLimiter, profileLimiter, registerLimiter } from '../middleware/rateLimit.js';
import { register, login, me, updateMe } from '../controllers/auth.js';
import { listUsers, createUser, updateUser, deleteUser } from '../controllers/users.js';
import { listWards, createWard, updateWard, deleteWard } from '../controllers/wards.js';
import { listRoutes, createRoute, updateRoute, deleteRoute } from '../controllers/routes.js';
import {
  listComplaints,
  createComplaint,
  updateComplaint,
  deleteComplaint,
} from '../controllers/complaints.js';
import { listTasks, generateTasks, updateBlock, deleteTask } from '../controllers/tasks.js';
import { overview, publicSummary } from '../controllers/stats.js';
import { runPickupReminders } from '../controllers/notifications.js';
import { ROLES } from '../models/User.js';
import { DAYS, WASTE_TYPES } from '../models/Route.js';
import { STATUSES } from '../models/Complaint.js';

const router = Router();

// ---- Shared validation rules (every free-text field has a length limit) ----
const opt = { values: 'falsy' }; // '' / null / undefined all count as "not provided"
const text = (field, label, max, required = false) => {
  const chain = body(field);
  if (required) chain.exists({ values: 'falsy' }).withMessage(`${label} is required`).bail();
  chain.isString().withMessage(`${label} must be text`).trim().isLength({ max }).withMessage(`${label} must be at most ${max} characters`);
  if (required) chain.notEmpty().withMessage(`${label} is required`);
  return chain;
};
const idParam = (name = 'id') => param(name).isMongoId().withMessage('Invalid id');

// Chains are mutable, so each rule is a factory: every route gets its own copy.
const emailRule = () => body('email').isString().isLength({ max: 254 }).isEmail().withMessage('Enter a valid email').normalizeEmail();
const passwordRule = () => body('password').isString().isLength({ min: 6, max: 72 }).withMessage('Password must be 6 to 72 characters');
const nameRule = () => text('name', 'Name', 80, true);
const phoneRule = () => body('phone').optional(opt).isString().trim().matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Enter a valid phone number');
const toleRule = () => text('tole', 'Tole', 80).optional(opt);
const wardRefRule = () => body('ward').optional(opt).isMongoId().withMessage('Invalid ward');

const wardRules = () => [
  body('number').isInt({ min: 1, max: 999 }).withMessage('Ward number must be between 1 and 999'),
  text('name', 'Ward name', 80, true),
  text('description', 'Description', 300).optional(opt),
];

const routeRules = () => [
  text('name', 'Route name', 80, true),
  body('ward').isMongoId().withMessage('Ward is required'),
  body('streets').optional().isArray({ max: 50 }).withMessage('A route can have at most 50 streets'),
  body('streets.*').isString().trim().isLength({ min: 1, max: 80 }).withMessage('Street names must be 1 to 80 characters'),
  body('collectionDays').optional().isArray({ max: 7 }).withMessage('Invalid collection days'),
  body('collectionDays.*').isIn(DAYS).withMessage('Invalid collection day'),
  body('wasteType').optional(opt).isIn(WASTE_TYPES).withMessage('Invalid waste type'),
  body('startTime').optional(opt).matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Start time must be HH:MM'),
  text('vehicle', 'Vehicle', 40).optional(opt),
  body('driver').optional(opt).isMongoId().withMessage('Invalid driver'),
];

const titleRule = () => text('title', 'Title', 120, true);
const descriptionRule = () => text('description', 'Description', 2000, true);

// ---- Auth ----
router.post('/auth/register', registerLimiter, [nameRule(), emailRule(), passwordRule(), phoneRule(), toleRule(), wardRefRule()], validate, register);
router.post(
  '/auth/login',
  loginLimiter,
  [emailRule(), body('password').isString().isLength({ min: 1, max: 72 }).withMessage('Password is required')],
  validate,
  login
);
router.get('/auth/me', protect, me);
// Profile: every signed-in user can edit their own name, phone and password
router.put(
  '/auth/me',
  protect,
  profileLimiter,
  [
    nameRule().optional(),
    phoneRule(),
    toleRule(),
    wardRefRule(),
    passwordRule().optional(opt),
    body('currentPassword').optional(opt).isString().isLength({ max: 72 }),
  ],
  validate,
  updateMe
);

// ---- Wards (read is public so the register form can list them) ----
router.get('/wards', listWards);
router.post('/wards', protect, authorize('admin'), wardRules(), validate, createWard);
router.put('/wards/:id', protect, authorize('admin'), [idParam(), ...wardRules()], validate, updateWard);
router.delete('/wards/:id', protect, authorize('admin'), [idParam()], validate, deleteWard);

// ---- Users (admin only) ----
router.get(
  '/users',
  protect,
  authorize('admin'),
  [query('q').optional().isString().isLength({ max: 80 }), query('role').optional().isIn(ROLES).withMessage('Invalid role')],
  validate,
  listUsers
);
router.post(
  '/users',
  protect,
  authorize('admin'),
  [nameRule(), emailRule(), passwordRule(), phoneRule(), toleRule(), wardRefRule(), body('role').isIn(ROLES).withMessage('Invalid role')],
  validate,
  createUser
);
router.put(
  '/users/:id',
  protect,
  authorize('admin'),
  [
    idParam(),
    nameRule().optional(),
    emailRule().optional(),
    passwordRule().optional(opt),
    phoneRule(),
    toleRule(),
    wardRefRule(),
    body('role').optional().isIn(ROLES).withMessage('Invalid role'),
    body('isActive').optional().isBoolean({ strict: true }).withMessage('isActive must be true or false'),
  ],
  validate,
  updateUser
);
router.delete('/users/:id', protect, authorize('admin'), [idParam()], validate, deleteUser);

// ---- Routes / schedules ----
router.get('/routes', protect, [query('ward').optional(opt).isMongoId().withMessage('Invalid ward')], validate, listRoutes);
router.post('/routes', protect, authorize('admin'), routeRules(), validate, createRoute);
router.put('/routes/:id', protect, authorize('admin'), [idParam(), ...routeRules()], validate, updateRoute);
router.delete('/routes/:id', protect, authorize('admin'), [idParam()], validate, deleteRoute);

// ---- Complaints ----
router.get(
  '/complaints',
  protect,
  authorize('admin', 'citizen'),
  [
    query('status').optional(opt).isIn(STATUSES).withMessage('Invalid status'),
    query('ward').optional(opt).isMongoId().withMessage('Invalid ward'),
    query('from').optional(opt).isISO8601().withMessage('Invalid date'),
    query('to').optional(opt).isISO8601().withMessage('Invalid date'),
  ],
  validate,
  listComplaints
);
router.post(
  '/complaints',
  protect,
  authorize('citizen'),
  uploadImage,
  [
    titleRule(),
    descriptionRule(),
    toleRule(),
    wardRefRule(),
  ],
  validate,
  createComplaint
);
router.put(
  '/complaints/:id',
  protect,
  authorize('admin', 'citizen'),
  uploadImage,
  [
    idParam(),
    titleRule().optional(),
    descriptionRule().optional(),
    toleRule(),
    body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
    text('adminNote', 'Note', 500).optional(opt),
  ],
  validate,
  updateComplaint
);
router.delete('/complaints/:id', protect, authorize('admin', 'citizen'), [idParam()], validate, deleteComplaint);

// ---- Driver tasks (block-by-block completion logging) ----
router.get(
  '/tasks',
  protect,
  authorize('admin', 'driver'),
  [query('route').optional(opt).isMongoId().withMessage('Invalid route')],
  validate,
  listTasks
);
router.post(
  '/tasks/generate',
  protect,
  authorize('admin'),
  [body('route').optional(opt).isMongoId().withMessage('Invalid route')],
  validate,
  generateTasks
);
router.patch(
  '/tasks/:id/blocks/:blockId',
  protect,
  authorize('driver'),
  [idParam(), idParam('blockId'), body('completed').isBoolean({ strict: true }).withMessage('completed must be true or false')],
  validate,
  updateBlock
);
router.delete('/tasks/:id', protect, authorize('admin'), [idParam()], validate, deleteTask);

// ---- Notifications ----
router.post('/notifications/pickup-reminders', protect, authorize('admin'), runPickupReminders);

// ---- Dashboard stats ----
router.get('/stats/overview', protect, overview);
// Totals shown on the public landing page
router.get('/stats/public', publicSummary);

export default router;
