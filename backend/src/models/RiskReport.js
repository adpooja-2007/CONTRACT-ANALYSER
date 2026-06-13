const mongoose = require('mongoose');

const RiskReportSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    unique: true
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  risks: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  },
  clauses: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

RiskReportSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const RiskReport = mongoose.model('RiskReport', RiskReportSchema);
module.exports = RiskReport;
