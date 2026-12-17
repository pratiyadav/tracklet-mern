import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Application, STATUSES } from './models/Application.js';
import { validateApplication } from './validation.js';

export const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database_unavailable' });
});

app.get('/api/applications', async (req, res, next) => {
  try {
    const { status = 'All', search = '' } = req.query;
    if (typeof status !== 'string' || (status !== 'All' && !STATUSES.includes(status))) {
      return res.status(400).json({ error: 'Invalid status filter.' });
    }
    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({ error: 'Search must be 100 characters or fewer.' });
    }
    const query = {};
    if (status !== 'All') query.status = status;
    if (search.trim()) {
      const term = escapeRegex(search.trim());
      query.$or = [
        { company: { $regex: term, $options: 'i' } },
        { role: { $regex: term, $options: 'i' } },
      ];
    }
    const applications = await Application.find(query).sort({ updatedAt: -1, _id: -1 }).lean();
    res.json({ applications });
  } catch (error) {
    next(error);
  }
});

app.post('/api/applications', async (req, res, next) => {
  try {
    const { value, errors } = validateApplication(req.body);
    if (Object.keys(errors).length)
      return res.status(400).json({ error: 'Check the highlighted fields.', details: errors });
    const application = await Application.create(value);
    res.status(201).json({ application });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/applications/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'Invalid application ID.' });
    const { value, errors } = validateApplication(req.body, { partial: true });
    if (Object.keys(errors).length)
      return res.status(400).json({ error: 'Check the highlighted fields.', details: errors });
    const application = await Application.findByIdAndUpdate(req.params.id, value, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    res.json({ application });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/applications/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ error: 'Invalid application ID.' });
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
