import mongoose from 'mongoose';

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 50,
    },
    color: {
      type: String,
      default: '#6B7280', // Gray-500
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'],
    },
    description: {
      type: String,
      maxlength: 200,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
tagSchema.index({ project: 1, deletedAt: 1 });
tagSchema.index({ name: 1, deletedAt: 1 });

export default mongoose.model('Tag', tagSchema);
