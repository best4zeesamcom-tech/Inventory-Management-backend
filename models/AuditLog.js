const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true
  },
  item: String,
  performedBy: String,
  timestamp: {
    type: Date,
    default: Date.now
  },
  oldValue: Number,
  newValue: Number
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
