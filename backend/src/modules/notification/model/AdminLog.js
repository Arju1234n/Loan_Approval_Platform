const mongoose = require('mongoose');

/**
 * Immutable audit log for every administrative action taken on the platform.
 * Database-level middleware rejects any modification or deletion attempts.
 */
const adminLogSchema = new mongoose.Schema(
  {
    adminId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action:   { type: String, required: true, index: true },
    target:   { type: String },
    targetId: { type: mongoose.Schema.Types.ObjectId, index: true },
    details:  { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const blockMutation = function() {
  const err = new Error('Audit logs are immutable and cannot be modified or deleted.');
  err.statusCode = 403;
  throw err;
};

['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'deleteOne', 'deleteMany', 'findOneAndDelete']
  .forEach((op) => {
    adminLogSchema.pre(op, blockMutation);
  });

module.exports = mongoose.model('AdminLog', adminLogSchema);
