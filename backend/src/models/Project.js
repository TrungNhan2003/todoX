import mongoose from 'mongoose';
import { PROJECT_STATUS, PROJECT_ROLE } from '../utils/constants.js';

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 2000,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        role: {
          type: String,
          enum: Object.values(PROJECT_ROLE),
          default: PROJECT_ROLE.MEMBER,
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: Object.values(PROJECT_STATUS),
      default: PROJECT_STATUS.ACTIVE,
    },
    startDate: {
      type: Date,
    },
    dueDate: {
      type: Date,
    },
    avatar: {
      type: String,
      default: null,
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

// Indexes for performance
projectSchema.index({ owner: 1, status: 1, deletedAt: 1 });
projectSchema.index({ members: 1 });
projectSchema.index({ status: 1, deletedAt: 1 });

// Virtual for task count (requires aggregation to populate)
projectSchema.virtual('taskCount').get(function () {
  return this._taskCount || 0;
});

export default mongoose.model('Project', projectSchema);
