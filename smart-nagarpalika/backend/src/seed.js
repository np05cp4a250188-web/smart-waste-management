import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Ward from './models/Ward.js';
import Route from './models/Route.js';

await connectDB();

// Admin
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@nagarpalika.test').toLowerCase();
let admin = await User.findOne({ email: adminEmail });
if (!admin) {
  admin = await User.create({
    name: process.env.ADMIN_NAME || 'System Admin',
    email: adminEmail,
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
  });
  console.log(`Admin created: ${adminEmail}`);
} else {
  console.log(`Admin already exists: ${adminEmail}`);
}

// Sample wards
const wards = [];
for (const [number, name] of [
  [1, 'Ward 1 - Bazaar'],
  [2, 'Ward 2 - Chowk'],
  [3, 'Ward 3 - Tinkune'],
]) {
  wards.push(await Ward.findOneAndUpdate({ number }, { number, name }, { upsert: true, new: true }));
}

// Sample driver
let driver = await User.findOne({ email: 'driver@nagarpalika.test' });
if (!driver) {
  driver = await User.create({
    name: 'Ram Driver',
    email: 'driver@nagarpalika.test',
    password: 'Driver@12345',
    role: 'driver',
  });
  console.log('Driver created: driver@nagarpalika.test / Driver@12345');
}

// Sample citizen (lives in Ward 1, so the sample route shows up on their schedule)
if (!(await User.exists({ email: 'citizen@nagarpalika.test' }))) {
  await User.create({
    name: 'Sita Citizen',
    email: 'citizen@nagarpalika.test',
    password: 'Citizen@12345',
    role: 'citizen',
    ward: wards[0]._id,
    tole: 'Main Road',
  });
  console.log('Citizen created: citizen@nagarpalika.test / Citizen@12345');
}

// Sample route
if (!(await Route.exists({ name: 'Bazaar Morning Run' }))) {
  await Route.create({
    name: 'Bazaar Morning Run',
    ward: wards[0]._id,
    streets: ['Main Road', 'Chandani Chowk', 'Temple Lane'],
    collectionDays: ['Sunday', 'Wednesday'],
    wasteType: 'organic',
    startTime: '07:00',
    vehicle: 'Truck BA 1 KHA 2345',
    driver: driver._id,
  });
  console.log('Sample route created');
}

await mongoose.disconnect();
console.log('Seed complete');
