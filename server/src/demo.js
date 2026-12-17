import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from './app.js';
import { Application } from './models/Application.js';

const mongo = await MongoMemoryServer.create();
await mongoose.connect(mongo.getUri());

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

await Application.insertMany([
  {
    company: 'Nimbus AI',
    role: 'Frontend Engineer',
    status: 'Applied',
    location: 'Remote',
    nextStep: 'Send portfolio to the hiring team',
    dueDate: daysFromNow(3),
    jobUrl: 'https://example.com/nimbus',
  },
  {
    company: 'Northstar Studio',
    role: 'Product Engineer',
    status: 'Interview',
    location: 'Bengaluru',
    nextStep: 'Prepare for the technical interview',
    dueDate: daysFromNow(1),
  },
  {
    company: 'Evergreen Labs',
    role: 'Full Stack Developer',
    status: 'Wishlist',
    location: 'Hybrid',
    nextStep: 'Tailor résumé and apply',
    dueDate: daysFromNow(7),
  },
  {
    company: 'Orbit Systems',
    role: 'Software Developer',
    status: 'Offer',
    location: 'Remote',
    nextStep: 'Review offer details',
  },
]);

const server = app.listen(4000, () =>
  console.log('Demo API listening on http://localhost:4000 (data is temporary)'),
);
async function shutdown() {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}
process.on('SIGINT', () => {
  shutdown().then(() => process.exit(0));
});
process.on('SIGTERM', () => {
  shutdown().then(() => process.exit(0));
});
