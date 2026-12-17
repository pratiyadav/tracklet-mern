import mongoose from 'mongoose';

export const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'Wishlist' },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    jobUrl: { type: String, trim: true, maxlength: 500, default: '' },
    nextStep: { type: String, trim: true, maxlength: 160, default: '' },
    dueDate: { type: String, default: '' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true },
);

applicationSchema.index({ updatedAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
