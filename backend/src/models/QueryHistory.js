const mongoose = require('mongoose');

const QuerySchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required:true},
  question: String,
  answer: String,
  sources: [String],
  createdAt: {type:Date, default:Date.now}
});

module.exports = mongoose.model('QueryHistory', QuerySchema);
