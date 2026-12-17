import { STATUSES } from './models/Application.js';

const allowedFields = [
  'company',
  'role',
  'status',
  'location',
  'jobUrl',
  'nextStep',
  'dueDate',
  'notes',
];
const limits = { company: 80, role: 100, location: 100, jobUrl: 500, nextStep: 160, notes: 1000 };

export function validateApplication(input, { partial = false } = {}) {
  const errors = {};
  const value = {};

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { value, errors: { body: 'Provide a JSON object.' } };
  }

  for (const field of Object.keys(input)) {
    if (!allowedFields.includes(field)) errors[field] = 'Unknown field.';
  }

  for (const field of allowedFields) {
    if (!(field in input)) {
      if (!partial && (field === 'company' || field === 'role')) errors[field] = 'Required.';
      continue;
    }
    if (typeof input[field] !== 'string') {
      errors[field] = 'Must be text.';
      continue;
    }
    const text = input[field].trim();
    if ((field === 'company' || field === 'role') && !text) errors[field] = 'Required.';
    if (limits[field] && text.length > limits[field])
      errors[field] = `Use ${limits[field]} characters or fewer.`;
    if (field === 'status' && !STATUSES.includes(text)) errors[field] = 'Choose a valid status.';
    if (field === 'jobUrl' && text) {
      try {
        const url = new URL(text);
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol');
      } catch {
        errors[field] = 'Enter a valid http or https URL.';
      }
    }
    if (field === 'dueDate' && text && !isValidDate(text))
      errors[field] = 'Use a real date in YYYY-MM-DD format.';
    value[field] = text;
  }

  if (partial && Object.keys(value).length === 0 && Object.keys(errors).length === 0) {
    errors.body = 'Provide at least one field to update.';
  }

  return { value, errors };
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
