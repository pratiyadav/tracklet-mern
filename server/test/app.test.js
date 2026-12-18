import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { app } from '../src/app.js';
import { Application } from '../src/models/Application.js';

let mongo;
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test('reports a healthy database connection', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('create, list, update and delete an application', async () => {
  const created = await request(app).post('/api/applications').send({
    company: 'Acme',
    role: 'Software Developer',
    status: 'Applied',
    dueDate: '2026-12-30',
    jobUrl: 'https://example.com/job',
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.application.company, 'Acme');
  const id = created.body.application._id;
  assert.equal(await Application.countDocuments(), 1);

  const listed = await request(app).get('/api/applications?status=Applied&search=acme');
  assert.equal(listed.status, 200);
  assert.equal(listed.body.applications.length, 1);
  assert.equal(listed.body.applications[0]._id, id);

  const updated = await request(app)
    .patch(`/api/applications/${id}`)
    .send({ status: 'Interview', nextStep: 'Prepare for call' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.application.status, 'Interview');
  assert.equal((await Application.findById(id)).nextStep, 'Prepare for call');

  const deleted = await request(app).delete(`/api/applications/${id}`);
  assert.equal(deleted.status, 204);
  assert.equal(await Application.countDocuments(), 0);
});

test('rejects invalid input and keeps the database unchanged', async () => {
  const invalid = await request(app).post('/api/applications').send({
    company: ' ',
    role: 'Engineer',
    status: 'Unknown',
    jobUrl: 'javascript:alert(1)',
    dueDate: '2026-02-30',
    extra: 'nope',
  });
  assert.equal(invalid.status, 400);
  assert.ok(invalid.body.details.company);
  assert.ok(invalid.body.details.status);
  assert.ok(invalid.body.details.jobUrl);
  assert.ok(invalid.body.details.dueDate);
  assert.ok(invalid.body.details.extra);
  assert.equal(await Application.countDocuments(), 0);
});

test('rejects invalid filters, IDs, and empty updates', async () => {
  assert.equal((await request(app).get('/api/applications?status=Unknown')).status, 400);
  assert.equal(
    (await request(app).patch('/api/applications/no-id').send({ status: 'Offer' })).status,
    400,
  );
  assert.equal(
    (await request(app).patch('/api/applications/507f1f77bcf86cd799439011').send({})).status,
    400,
  );
  assert.equal(
    (await request(app).delete('/api/applications/507f1f77bcf86cd799439011')).status,
    404,
  );
});
