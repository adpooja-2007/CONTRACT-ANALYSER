const mongoose = require('mongoose');

const SummarySchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    unique: true
  },
  shortSummary: {
    type: String,
    required: true
  },
  detailedSummary: {
    type: String,
    required: true
  },
  keyHighlights: {
    type: [String],
    default: []
  },
  entities: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

SummarySchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const Summary = mongoose.model('Summary', SummarySchema);
module.exports = Summary;
