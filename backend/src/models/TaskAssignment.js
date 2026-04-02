import mongoose from 'mongoose';

const taskAssignmentSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['ASSIGNEE', 'REVIEWER', 'COLLABORATOR'],
      default: 'ASSIGNEE',
    },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'DECLINED', 'COMPLETED'],
      default: 'PENDING',
    },
    acceptedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
taskAssignmentSchema.index({ task: 1, user: 1 });
taskAssignmentSchema.index({ task: 1, status: 1 });

export default mongoose.model('TaskAssignment', taskAssignmentSchema);
