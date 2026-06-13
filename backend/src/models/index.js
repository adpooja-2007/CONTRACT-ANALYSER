const connectDB = require('../config/db');
const User = require('./User');
const Document = require('./Document');
const Summary = require('./Summary');
const RiskReport = require('./RiskReport');
const ChatHistory = require('./ChatHistory');

module.exports = {
  connectDB,
  User,
  Document,
  Summary,
  RiskReport,
  ChatHistory
};
